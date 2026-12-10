/**
 * Client do PostgreSQL com o driver `pg` (node-postgres), pronto para usar.
 *
 * - Use nos `models/`: `const { rows } = await getPool().query("SELECT ...", [param]);`
 * - Conexão: `DATABASE_URL` no `Backend/.env` (no Docker, o compose troca o host para `postgres`).
 * - O pool é criado no primeiro uso, para a API subir mesmo sem banco (a feature `exemplo` é em memória).
 */
import dotenv from "dotenv";
import pg from "pg";

dotenv.config();

let pool: pg.Pool | null = null;

export function getPool(): pg.Pool {
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL não está definida no Backend/.env.");
  }
  pool = new pg.Pool({
    connectionString,
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
    max: 20,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
  // Conexão ociosa que cai (banco reiniciado) dispara "error" no pool; sem listener, a API cai junto.
  pool.on("error", (error) => console.error("[postgres] erro no pool de conexões:", error.message));
  return pool;
}

/** Fecha o pool (scripts e testes). */
export async function closePool(): Promise<void> {
  await pool?.end();
  pool = null;
}
