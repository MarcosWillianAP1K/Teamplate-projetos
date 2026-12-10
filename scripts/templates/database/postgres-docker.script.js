// Setup do PostgreSQL. Com Docker, o container aplica o database.sql e o seed na primeira subida.
// Sem Docker: Postgres local; migration manual, ou automática com DATABASE_URL em Database/.env.
const SQL = ["Database/database.sql", "Database/seeds/*.sql"];

export default {
  requires: [{ name: "PostgreSQL 16 (psql)", check: "psql --version", min: 16, link: "postgres", required: true, if: "!docker" }],
  migration: { docker: true, where: "psql ou no cliente do seu Postgres", auto: { file: "Database/.env", key: "DATABASE_URL" }, files: SQL },
  async connect(ctx) {
    if (ctx.flags.docker) return { status: "skip", detail: "conferido no teste com Docker" };
    const url = ctx.env("Database/.env", "DATABASE_URL");
    if (!url) return { status: "skip", detail: "preencha DATABASE_URL em Database/.env para o setup conferir a conexão" };
    return ctx.countExemplo(url);
  },
};
