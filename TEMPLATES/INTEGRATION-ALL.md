# INTEGRATION-ALL — integrar o projeto gerado

<!-- @inject INTEGRATION_HEADER -->

> **Para a IA:** este arquivo é a sua primeira tarefa neste projeto. Execute tudo, na ordem, antes de qualquer outro pedido. O pedido **"Faça a integração"** do usuário significa: execute este arquivo.
> **Para quem montou o projeto à mão:** copie as pastas das peças (de `TEMPLATES/` no catálogo) para a raiz do projeto, coloque este arquivo na raiz e peça para a sua IA: "Faça a integração".

**Resultado esperado, sem exceção:** o projeto integrado, testado, **sem nenhum arquivo de integração**, sem processo rodando e pronto para o usuário começar, como um projeto novo e limpo. Não existe "integração parcial" nem "pendências para depois".

---

## Regras (leia antes de editar qualquer coisa)

1. **Leia primeiro, edite depois.** Leia este arquivo inteiro e **todos** os arquivos de integração do projeto antes da primeira edição:
   - `Frontend/INTEGRATION.md`, `Backend/INTEGRATION.md` e `Database/INTEGRATION.md` (só os que existirem);
   - os `INTEGRATION-*.md` da raiz (um por peça de docs: `INTEGRATION-DOCS-PROJETO.md`, `INTEGRATION-DOCS-SPRINTS.md`, `INTEGRATION-DOCS-TASKS.md`).
2. **Tudo que depende do usuário é pedido de uma vez, no passo 0, antes de editar.** Instalar programa, ligar o Docker, criar conta, colar chave ou URL, autorizar `pip install`: tudo vai numa única mensagem. Sem as respostas, você **não começa**. Com elas, vai do passo 1 até o fim (limpeza incluída) **sem parar para pedir aprovação** e sem deixar nada pendente.
3. **Segredos:** chave e URL reais (Supabase, Neon) só entram nos `.env` (que o git ignora). Nunca em arquivo versionado, no relatório ou em log. Nunca invente valor.
4. **Faça só a integração.** Não refatore, não renomeie, não "melhore" o código das peças, não troque bibliotecas, não apague a feature `exemplo`.
5. **Evidência antes de afirmar.** Não diga que algo passou sem rodar o comando e mostrar a saída real no relatório.
6. **Falhou? Ache a causa e corrija.** Proibido pular ou apagar teste, `@ts-ignore`, `any`, `eslint-disable` ou `try/catch` vazio. Só pare se a correção depender do usuário (ex.: a chave que ele mandou é inválida): peça o que falta e, com a resposta, **continue de onde parou até o fim**.
7. **Não instale nada global por conta própria** (Node, Python, Postgres, Docker). Quem instala é o usuário, depois das instruções do passo 0. Pacote de projeto (`npm install`, `pip install` de um item autorizado no passo 0) você instala.
8. **Todo processo que você subir, você derruba.** Servidor de dev (`npm run dev`, `vite`, `tsx watch`, `uvicorn`, `mkdocs serve`…), container (`docker compose up`) e qualquer terminal em segundo plano. Prefira rodar em segundo plano e encerrar assim que a checagem terminar. No fim, o passo 8 confere que nenhuma porta do projeto ficou aberta.
9. **Não faça commit nem push**, a menos que o usuário peça.

---

## Passos (marque `[x]` em cada um ao concluir)

> **Cada stack tem o próprio jeito de instalar, rodar e testar** (npm, pip, flutter, etc.). Os comandos certos estão no `INTEGRATION.md` de cada pasta, nas seções "Passos" e "Como testar". Use esses comandos, não um comando genérico. Os scripts do `package.json` da raiz, quando existem, são só atalhos que chamam os comandos de cada stack.

0. [ ] **Pré-requisitos e tudo que depende do usuário — antes de qualquer edição.**
   1. Junte a tabela abaixo com a seção "Pré-requisitos" de **todos** os arquivos de integração e rode cada comando da coluna "Como conferir". Se o projeto usa Docker, ele precisa estar **ligado** (`docker info` sem erro).
   2. Liste o que o usuário precisa fornecer, lendo os "Passos" de cada `INTEGRATION.md`: contas, chaves e URLs (Supabase, Neon), board (GitHub/Jira).
   3. Para cada item **opcional** que falta (ex.: MkDocs, `psql`), pergunte se ele quer instalar agora ou deixar de fora. "Deixar de fora" tira a checagem desse item do escopo: não é pendência.

   | O que | Obrigatório? | Como conferir | Se faltar (oficial) |
   |---|---|---|---|
   | Git | Sim | `git --version` | https://git-scm.com/downloads |
<!-- @if docker -->
   | Docker (com Compose) **ligado** | Sim | `docker --version`, `docker compose version` e `docker info` (sem erro) | https://docs.docker.com/get-started/get-docker/ (Windows: Docker Desktop com WSL 2; abra o Docker Desktop antes) |
<!-- @endif -->

   - **Nada faltando e nada a pedir:** mostre a lista conferida (item e versão) e siga direto para o passo 1.
   - **Falta algo ou há algo a pedir:** **pare aqui, sem editar nem instalar nada**, e mande **uma única mensagem** com:
     1. o que já está OK (item e versão) e o que falta;
     2. para cada programa que falta, o **passo a passo de instalação** para o sistema do usuário (Windows, macOS ou Linux; pergunte se não souber), com o **link oficial** de download (sem download, o link da documentação oficial);
     3. como conferir depois de instalar (fechar e abrir o terminal de novo e rodar o comando de versão);
     4. o que ele precisa mandar ou decidir: cada chave/URL (onde pegar, passo a passo) e cada opcional (instalar ou deixar de fora);
     5. por último, em destaque: "Quando estiver tudo pronto, me mande as respostas e escreva de novo: **Faça a integração**".
   - Na volta, confira tudo de novo. Ficou faltando algo? Repita esta mensagem só com o que falta.

1. [ ] **Dependências:** em cada pasta (`Frontend/`, `Backend/`, `Database/`, docs), rode a instalação descrita no "Passos" do `INTEGRATION.md` dela.
2. [ ] **Variáveis de ambiente:** para cada pasta com `.env.example`, crie o `.env` ao lado, com o mesmo conteúdo, e troque os valores de exemplo pelas chaves/URLs reais que o usuário mandou no passo 0.
3. [ ] **Cola entre as peças:** execute o restante da seção "Passos" de cada `INTEGRATION.md` (client do banco, tabelas e seeds, CORS, URL da API/proxy).
4. [ ] **Documentação do projeto:** confira:
   - o `AGENTS.md` tem uma seção para cada camada e opção presente (backend, frontend, banco, testes, CI, Docker, docs) e nenhuma seção de camada ausente;
   - o `CLAUDE.md` referencia o `AGENTS.md`;
   - os comandos do `README.md` existem;
   - o `.github/workflows/ci.yml`, se existir, só roda pastas que existem.
5. [ ] **Teste local, stack por stack:** para cada pasta, rode **todos** os comandos da seção "Como testar" do `INTEGRATION.md` dela: checagem de tipos/compilação, testes automatizados (se o projeto tem testes), build e subir em modo dev. Confira o critério de "pronto" que cada `INTEGRATION.md` define. Depois, com tudo rodando junto, confira a conversa entre as camadas:
   - se há backend, a API responde (ex.: a rota de exemplo no envelope `{ data, message }`; use `127.0.0.1` se `localhost` falhar);
   - se há frontend, a tela abre sem erro no console e mostra os dados da API (ou do mock);
   - se há banco, o teste de conexão do `Database/INTEGRATION.md` passa.

   **Derrube agora** todos os processos que você subiu neste passo.
<!-- @if docker -->
6. [ ] **Teste com Docker:**
   - `docker compose config --quiet` sem erro;
   - `docker compose up --build -d`;
   - em `docker compose ps`, todos os serviços `healthy`;
   - repita as checagens de conversa entre camadas do passo 5;
   - `docker compose down` no fim (sem `-v`, para não apagar o volume do banco).
<!-- @endif -->
<!-- @if !docker -->
6. [x] **Teste com Docker:** não se aplica (o projeto foi gerado sem Docker).
<!-- @endif -->
7. [ ] **Limpeza** (seção abaixo). Faça assim que os passos anteriores passarem, **sem pedir aprovação**: ela faz parte da integração.
8. [ ] **Nada rodando:** confira que nenhuma porta do projeto ficou aberta (3000, 5173, 8000, 8080, 5432 e as que os `INTEGRATION.md` citarem). Achou algo que você subiu? Encerre e confira de novo.
   - Windows (PowerShell): `Get-NetTCPConnection -State Listen -LocalPort 3000,5173,8000,8080,5432 -ErrorAction SilentlyContinue`
   - macOS/Linux: `lsof -nP -iTCP:3000 -iTCP:5173 -iTCP:8000 -iTCP:8080 -iTCP:5432 -sTCP:LISTEN`
<!-- @if docker -->
   - Docker: `docker compose ps` vazio.
<!-- @endif -->
9. [ ] **Relatório no chat** (curto): os pré-requisitos conferidos, o que foi feito, cada comando com a saída real (resumida), a confirmação da limpeza e das portas livres. Sem seção de pendências: se algo ficou de fora, foi porque o usuário escolheu no passo 0, e isso aparece numa linha.

---

## Limpeza (passo 7)

**Apague:**
- `Frontend/INTEGRATION.md`, `Backend/INTEGRATION.md`, `Database/INTEGRATION.md` e os `INTEGRATION-*.md` da raiz (os que existirem);
- este `INTEGRATION-ALL.md`;
- no `AGENTS.md` e no `CLAUDE.md`, o bloco entre `<!-- integration:start -->` e `<!-- integration:end -->`, com essas duas linhas;
- o que os testes e builds deixaram: pastas `dist/`, `build/`, `coverage/` e `site/` (MkDocs), e arquivos `*.log`.

**Não apague:** os `.env` (o git já os ignora), `node_modules` e ambientes virtuais (o projeto fica pronto para rodar), a feature `exemplo`, os testes, os arquivos de Docker e de CI, os `.env.example`.

**Confira que ficou limpo:** a busca abaixo não pode achar nada.

- Com git: `git grep -n -I -e "INTEGRATION" -e "@inject" -e "@if " -e "@endif" -e "__PROJECT_" -e "integration:start" -- . ':!node_modules'`
- Sem git (PowerShell): `Get-ChildItem -Recurse -File | Where-Object { $_.FullName -notmatch '\\node_modules\\|\\.venv\\' } | Select-String -Pattern 'INTEGRATION','@inject','@if ','@endif','__PROJECT_','integration:start' -SimpleMatch`
- Sem git (macOS/Linux): `grep -rnI --exclude-dir=node_modules --exclude-dir=.venv -e "INTEGRATION" -e "@inject" -e "@if " -e "@endif" -e "__PROJECT_" -e "integration:start" .`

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
