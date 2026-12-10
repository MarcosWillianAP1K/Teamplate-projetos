// Setup do Neon: chave do backend, migration (manual por padrão) e conferência da conexão.
export default {
  secrets: [{ file: "Backend/.env", key: "DATABASE_URL", pattern: "-pooler\\.", if: "backend" }],
  migration: {
    where: "SQL Editor do Neon (console.neon.tech)",
    auto: { file: "Database/.env", key: "DATABASE_URL_UNPOOLED" },
    files: ["Database/database.sql", "Database/seeds/*.sql"],
  },
  async connect(ctx) {
    const url = ctx.env("Backend/.env", "DATABASE_URL") ?? ctx.env("Database/.env", "DATABASE_URL_UNPOOLED");
    if (!url) return { status: "skip", detail: "sem URL do Neon no .env" };
    return ctx.countExemplo(url);
  },
};
