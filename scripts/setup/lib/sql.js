// Migrations e consultas pelo driver pg. Se o pg não estiver instalado, instala só para o setup (scripts/setup/node_modules).
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { runLive } from "./run.js";

/** Carrega o pg do setup, do backend ou da raiz; instala no setup se não achar. */
export function loadPg(root, setupDir) {
  const candidates = [path.join(setupDir, "package.json"), path.join(root, "Backend", "package.json"), path.join(root, "package.json")];
  for (const pkg of candidates) {
    if (!fs.existsSync(pkg)) continue;
    try {
      return createRequire(pkg)("pg");
    } catch (err) {
      if (err.code !== "MODULE_NOT_FOUND") throw err;
    }
  }
  console.log("   Instalando a biblioteca pg para o setup...");
  if (!runLive("npm install --no-save --no-audit --no-fund pg", { cwd: setupDir })) throw new Error("não consegui instalar o pg (npm install pg).");
  return createRequire(path.join(setupDir, "package.json"))("pg");
}

export async function withClient(pg, url, fn) {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.end();
  }
}

/** "Database/seeds/*.sql" vira a lista ordenada de arquivos; caminhos sem * passam direto. */
export function expandFiles(root, patterns) {
  return patterns.flatMap((p) => {
    if (!p.endsWith("/*.sql")) return [path.join(root, p)];
    const dir = path.join(root, p.slice(0, -"/*.sql".length));
    return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort().map((f) => path.join(dir, f)) : [];
  });
}

/** Aplica cada arquivo .sql inteiro, em ordem (o SQL das peças é idempotente). */
export async function applySqlFiles(pg, url, files) {
  await withClient(pg, url, async (client) => {
    for (const f of files) await client.query(fs.readFileSync(f, "utf8"));
  });
}

/** Host da URL, para mostrar sem expor usuário e senha. */
export function hostOf(url) {
  try { return new URL(url).host; } catch { return "banco"; } // URL malformada: mostra um nome genérico
}
