// Arquivos .env: criar a partir do .env.example e saber se uma chave já foi preenchida. Nunca imprime valores.
import fs from "node:fs";
import path from "node:path";

const SKIP = new Set(["node_modules", ".git", "dist", "build", "coverage", ".venv"]);

export function parseEnv(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  }
  return out;
}

export const readEnv = (file) => (fs.existsSync(file) ? parseEnv(fs.readFileSync(file, "utf8")) : {});

/** Cria o .env ao lado de cada .env.example, sem sobrescrever. Devolve os caminhos criados (relativos à raiz). */
export function ensureEnvFiles(root) {
  const created = [];
  const visit = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) { if (!SKIP.has(e.name)) visit(path.join(dir, e.name)); continue; }
      if (e.name !== ".env.example") continue;
      const env = path.join(dir, ".env");
      if (fs.existsSync(env)) continue;
      fs.copyFileSync(path.join(dir, e.name), env);
      created.push(path.relative(root, env).split(path.sep).join("/"));
    }
  };
  visit(root);
  return created;
}

/**
 * Situação de uma chave: "ok" | "missing" (vazia) | "example" (igual ao .env.example) | "invalid" (fora do pattern).
 * secret: { file: "Backend/.env", key: "DATABASE_URL", pattern?: "-pooler\\." }
 */
export function secretStatus(root, { file, key, pattern }) {
  const value = readEnv(path.join(root, file))[key] ?? "";
  if (!value) return "missing";
  const example = readEnv(path.join(root, `${file}.example`))[key] ?? "";
  if (example && value === example) return "example";
  if (pattern && !new RegExp(pattern).test(value)) return "invalid";
  return "ok";
}

/** Valor da chave, só se ela já foi preenchida de verdade (senão null). */
export function envValue(root, file, key) {
  return secretStatus(root, { file, key }) === "ok" ? readEnv(path.join(root, file))[key] : null;
}
