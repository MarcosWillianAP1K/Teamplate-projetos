// Esqueleto do script de uma stack. Copie para scripts/templates/<camada>/<id-da-peça>.script.js
// (mesmo nome da pasta em TEMPLATES/<camada>/<id-da-peça>/). Tudo é opcional: apague o que a stack não usa.
// "if" usa as mesmas flags do @if: tests, docker, ci, frontend, backend, database, docs, id das peças, board-github...
export default {
  // 1. Programas que precisam estar instalados. link = chave de scripts/links.js (ou uma URL).
  requires: [
    { name: "Python 3.12+", check: "python --version", min: 3, link: "python", required: true },
    // opcional: { name: "...", check: "...", link: "...", required: false, alternative: "o que fazer sem ele" },
  ],

  // 2. Bibliotecas da stack. done = pasta que existe quando já foi instalado (o setup pula).
  install: { cmd: "cd Backend && pip install -r requirements.txt", done: "Backend/.venv" },

  // 3. Chaves que o usuário precisa colocar no .env (vazia ou igual ao .env.example = faltando).
  secrets: [
    // { file: "Backend/.env", key: "API_KEY", pattern: "^sk-", if: "backend" },
  ],

  // 4. Só bancos. Padrão: manual. Com a variável "auto" preenchida, o setup aplica os arquivos pelo pg.
  // migration: { where: "SQL Editor do seu banco", auto: { file: "Database/.env", key: "DATABASE_URL" }, files: ["Database/database.sql", "Database/seeds/*.sql"] },

  // 5. Conferência de conexão (opcional). ctx: { root, flags, env(file, key), query(url, sql) }.
  // async connect(ctx) { return { status: "ok" | "todo" | "fail" | "skip", detail: "..." }; },

  // 6. Testes padrão, em ordem; o primeiro que falha para a stack. needs = nome de um requires opcional.
  verify: [
    { name: "Tipos", cmd: "cd Backend && mypy ." },
    { name: "Testes", cmd: "cd Backend && pytest", if: "tests" },
  ],

  // 7. Servidor local: o setup sobe, confere a health e derruba; no fim pergunta se quer deixar rodando.
  serve: { name: "backend", cmd: "cd Backend && uvicorn main:app --port 8000", port: 8000, health: "http://127.0.0.1:8000/api/exemplo", expect: "\"data\"" },

  // 8. O que os testes geram e o setup apaga no fim.
  clean: ["Backend/dist"],
};
