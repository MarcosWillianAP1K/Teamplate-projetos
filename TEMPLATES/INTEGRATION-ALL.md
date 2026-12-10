# INTEGRATION-ALL — integrar o projeto gerado

<!-- @inject INTEGRATION_HEADER -->

> **Para a IA:** este arquivo é a sua primeira tarefa neste projeto. Execute tudo, na ordem, antes de qualquer outro pedido.
> **Para quem montou o projeto à mão:** copie as pastas das peças (de `TEMPLATES/` no catálogo) para a raiz do projeto, coloque este arquivo na raiz e peça para a sua IA: "leia e execute o INTEGRATION-ALL.md".

---

## Regras (leia antes de editar qualquer coisa)

1. **Leia primeiro, edite depois.** Leia este arquivo inteiro e **todos** os arquivos de integração do projeto antes da primeira edição:
   - `Frontend/INTEGRATION.md`, `Backend/INTEGRATION.md` e `Database/INTEGRATION.md` (só os que existirem);
   - os `INTEGRATION-*.md` da raiz (um por peça de docs: `INTEGRATION-DOCS-PROJETO.md`, `INTEGRATION-DOCS-SPRINTS.md`, `INTEGRATION-DOCS-TASKS.md`).
2. **Faça só a integração.** Não refatore, não renomeie, não "melhore" o código das peças, não troque bibliotecas, não apague a feature `exemplo`.
3. **Nunca invente chaves nem escreva segredo real.** Crie cada `.env` copiando o `.env.example` da mesma pasta, com os valores de exemplo. Se um passo precisar de chave real (ex.: Supabase), **pare e peça ao usuário**, que cola a chave.
4. **Evidência antes de afirmar.** Não diga que algo passou sem rodar o comando e mostrar a saída real no relatório.
5. **Falhou? Ache a causa e corrija.** Proibido pular ou apagar teste, `@ts-ignore`, `any`, `eslint-disable` ou `try/catch` vazio.
6. **Faltou informação que muda o resultado? Pergunte ao usuário.** Não adivinhe.
7. **Não instale nada global** (Postgres, Docker, Python, MkDocs) sem o usuário concordar. Se faltar uma ferramenta, registre a pendência e siga com o resto.
8. **Não faça commit nem push**, a menos que o usuário peça.

---

## Passos (marque `[x]` em cada um ao concluir)

> **Cada stack tem o próprio jeito de instalar, rodar e testar** (npm, pip, flutter, etc.). Os comandos certos estão no `INTEGRATION.md` de cada pasta, nas seções "Passos" e "Como testar". Use esses comandos, não um comando genérico. Os scripts do `package.json` da raiz, quando existem, são só atalhos que chamam os comandos de cada stack.

1. [ ] **Dependências:** em cada pasta (`Frontend/`, `Backend/`, `Database/`, docs), rode a instalação descrita no "Passos" do `INTEGRATION.md` dela.
2. [ ] **Variáveis de ambiente:** para cada pasta com `.env.example`, crie o `.env` ao lado, com o mesmo conteúdo.
3. [ ] **Cola entre as peças:** execute o restante da seção "Passos" de cada `INTEGRATION.md` (client do banco, CORS, URL da API/proxy, chaves).
4. [ ] **Documentação do projeto:** confira:
   - o `AGENTS.md` tem uma seção para cada camada e opção presente (backend, frontend, banco, testes, CI, Docker, docs) e nenhuma seção de camada ausente;
   - o `CLAUDE.md` referencia o `AGENTS.md`;
   - os comandos do `README.md` existem;
   - o `.github/workflows/ci.yml`, se existir, só roda pastas que existem.
5. [ ] **Teste local, stack por stack:** para cada pasta, rode **todos** os comandos da seção "Como testar" do `INTEGRATION.md` dela: checagem de tipos/compilação, testes automatizados (se o projeto tem testes), build e subir em modo dev. Confira o critério de "pronto" que cada `INTEGRATION.md` define. Depois, com tudo rodando junto, confira a conversa entre as camadas:
   - se há backend, a API responde (ex.: a rota de exemplo no envelope `{ data, message }`);
   - se há frontend, a tela abre sem erro no console e mostra os dados da API (ou do mock);
   - se há banco, o teste de conexão do `Database/INTEGRATION.md` passa.

   Pare os processos que você subiu ao terminar.
6. [ ] **Teste com Docker** (só se existir `docker-compose.yml`):
   - `docker compose config --quiet` sem erro;
   - `docker compose up --build -d`;
   - em `docker compose ps`, todos os serviços `healthy`;
   - repita as checagens de conversa entre camadas do passo 5;
   - `docker compose down` no fim.

   Sem Docker instalado: registre a pendência e não marque este passo.
7. [ ] **Relatório no chat:** o que foi feito, cada comando rodado com a saída real (resumida), o que ficou pendente e por quê.

---

## Limpeza (só depois que os passos 1 a 6 passarem)

Com a integração completa e aprovada por você (todos os passos aplicáveis marcados e verdes), deixe o projeto limpo.

**Apague:**
- `Frontend/INTEGRATION.md`, `Backend/INTEGRATION.md`, `Database/INTEGRATION.md` e os `INTEGRATION-*.md` da raiz (os que existirem);
- este `INTEGRATION-ALL.md`;
- no `AGENTS.md` e no `CLAUDE.md`, o bloco entre `<!-- integration:start -->` e `<!-- integration:end -->`, com essas duas linhas.

**Não apague:** os `.env` (o git já os ignora), a feature `exemplo`, os testes, os arquivos de Docker e de CI, os `.env.example`.

**Confira que ficou limpo:** a busca abaixo não pode achar nada.

```bash
git grep -n -I -e "INTEGRATION" -e "@inject" -e "@if " -e "@endif" -e "__PROJECT_" -e "integration:start" -- . ':!node_modules'
```

Sem git: use a busca do seu editor com os mesmos termos.

---

## Último passo (sempre, com ou sem docs)

Termine a sua mensagem com esta pergunta ao usuário:

> "A integração terminou e o projeto está limpo. Você já tem alguma documentação inicial do projeto, ou uma ideia do que quer construir? Me descreva (ou mande os arquivos) que eu começo a documentar e a configurar o projeto do jeito que você quer."

Com a resposta, documente só nas peças de docs que o projeto tem:
<!-- @if docs-projeto -->
- **Docs do projeto:** visão geral e escopo em `docs/DocsProjeto/01-visao-geral/`, requisitos (RF, RNF, RN) em `docs/DocsProjeto/02-engenharia-requisitos/`, na ordem do `docs/DocsProjeto/README.md`.
<!-- @endif -->
<!-- @if docs-sprints -->
- **Docs de sprints:** a primeira sprint em `docs/DocsSprints/sprints/sprint-1.md` (a partir do `template-sprint.md`) e a linha dela no hub `visao_geral.md`.
<!-- @endif -->
<!-- @if docs-tasks -->
- **Docs de tasks:** os cards da primeira entrega em `docs/DocsTasks/`, no padrão de 8 campos do `AGENTS.md`, com critérios de aceite desmarcados.
<!-- @endif -->
<!-- @if board-github -->
  Depois, ofereça ajudar a configurar o GitHub Projects seguindo `docs/DocsTasks/github-projects.md`.
<!-- @endif -->
<!-- @if board-jira -->
  Depois, ofereça ajudar a configurar o Jira seguindo `docs/DocsTasks/jira.md`.
<!-- @endif -->
<!-- @if !docs -->
- **Sem docs:** ofereça registrar a ideia numa seção "Sobre o projeto" no `README.md` e no `AGENTS.md`, ou adicionar peças de docs depois (gerando um projeto só com elas no `npm run new` do catálogo e copiando `docs/`).
<!-- @endif -->
- **Em qualquer caso:** não comece a programar features antes dessa conversa.
