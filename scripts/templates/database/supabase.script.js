// Setup do Supabase: chaves do back e do front, migration (manual por padrão) e conferência pela API REST.
export default {
  secrets: [
    { file: "Backend/.env", key: "SUPABASE_URL", pattern: "^https://", if: "backend" },
    { file: "Backend/.env", key: "SUPABASE_ANON_KEY", if: "backend" },
    { file: "Backend/.env", key: "SUPABASE_SERVICE_ROLE_KEY", if: "backend" },
    { file: "Frontend/.env", key: "VITE_SUPABASE_URL", pattern: "^https://", if: "frontend" },
    { file: "Frontend/.env", key: "VITE_SUPABASE_ANON_KEY", if: "frontend" },
  ],
  migration: {
    where: "SQL Editor do Supabase (supabase.com/dashboard)",
    auto: { file: "Database/.env", key: "SUPABASE_DB_URL" },
    files: ["Database/database.sql", "Database/seeds/*.sql"],
  },
  async connect(ctx) {
    const url = ctx.env("Backend/.env", "SUPABASE_URL") ?? ctx.env("Frontend/.env", "VITE_SUPABASE_URL");
    const key = ctx.env("Backend/.env", "SUPABASE_ANON_KEY") ?? ctx.env("Frontend/.env", "VITE_SUPABASE_ANON_KEY");
    if (!url || !key) return { status: "skip", detail: "sem chaves do Supabase no .env" };
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/exemplo?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) return { status: "ok", detail: "a tabela exemplo responde pela API" };
    if (res.status === 404) return { status: "todo", detail: "a tabela exemplo não existe: rode a migration" };
    return { status: "fail", detail: `a API do Supabase respondeu ${res.status}: confira as chaves` };
  },
};
