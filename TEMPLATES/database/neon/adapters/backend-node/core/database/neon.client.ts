/**
 * Client do banco Neon (PostgreSQL serverless) com o driver `pg` (node-postgres).
 *
 * - Use nos `models/`: `const { rows } = await getPool().query("SELECT ...", [param]);`
 * - `DATABASE_URL` no `Backend/.env` é a connection string **pooled** do Neon (host com `-pooler`).
 * - O pool é criado no primeiro uso, para a API subir mesmo antes de o `.env` ter a URL real.
 */
import dotenv from "dotenv";
import pg from "pg";

dotenv.config();

let pool: pg.Pool | null = null;

export function getPool(): pg.Pool {
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL não está definida no Backend/.env (use a connection string pooled do Neon).");
  }
  pool = new pg.Pool({ connectionString, max: 10, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 10_000 });
  // O Neon desliga o compute ocioso e derruba as conexões paradas; sem este listener o erro do pool derruba a API.
  pool.on("error", (error) => console.error("[neon] erro no pool de conexões:", error.message));
  return pool;
}

/** Fecha o pool (scripts e testes). */
export async function closePool(): Promise<void> {
  await pool?.end();
  pool = null;
}
