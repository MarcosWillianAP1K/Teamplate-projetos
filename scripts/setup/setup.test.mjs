// Testes das peças do setup: node --test scripts/
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ensureEnvFiles, envValue, parseEnv, secretStatus } from "./lib/env.js";
import { checkRequire } from "./lib/requires.js";
import { expandFiles, hostOf } from "./lib/sql.js";
import { unquote } from "./lib/prompt.js";
import { parseArgs } from "./setup.js";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "setup-"));

test("env: cria .env sem sobrescrever e classifica as chaves", () => {
  const root = tmp();
  fs.mkdirSync(path.join(root, "Backend"));
  fs.writeFileSync(path.join(root, "Backend/.env.example"), "A=\nB=exemplo\nC=x\n");
  assert.deepEqual(ensureEnvFiles(root), ["Backend/.env"]);
  assert.deepEqual(ensureEnvFiles(root), [], "não recria");
  fs.writeFileSync(path.join(root, "Backend/.env"), 'A=\nB=exemplo\nC="https://abc"\n');
  assert.equal(secretStatus(root, { file: "Backend/.env", key: "A" }), "missing");
  assert.equal(secretStatus(root, { file: "Backend/.env", key: "B" }), "example");
  assert.equal(secretStatus(root, { file: "Backend/.env", key: "C", pattern: "^https://" }), "ok");
  assert.equal(secretStatus(root, { file: "Backend/.env", key: "C", pattern: "-pooler" }), "invalid");
  assert.equal(envValue(root, "Backend/.env", "C"), "https://abc");
  assert.equal(envValue(root, "Backend/.env", "B"), null);
  assert.deepEqual(parseEnv("# c\nX = 1\n"), { X: "1" });
});

test("requires: versão mínima pelo primeiro número", () => {
  const fake = (output, ok = true) => () => ({ ok, output });
  assert.deepEqual(checkRequire({ check: "x", min: 22 }, fake("v22.3.0")), { ok: true, version: "22.3.0" });
  assert.equal(checkRequire({ check: "x", min: 22 }, fake("v20.1.0")).ok, false);
  assert.equal(checkRequire({ check: "x" }, fake("", false)).ok, false);
});

test("sql: expande seeds em ordem e não mostra a senha", () => {
  const root = tmp();
  fs.mkdirSync(path.join(root, "Database/seeds"), { recursive: true });
  for (const f of ["02_b.sql", "01_a.sql", "x.txt"]) fs.writeFileSync(path.join(root, "Database/seeds", f), "");
  const files = expandFiles(root, ["Database/database.sql", "Database/seeds/*.sql"]).map((f) => path.basename(f));
  assert.deepEqual(files, ["database.sql", "01_a.sql", "02_b.sql"]);
  assert.equal(hostOf("postgresql://u:segredo@host.neon.tech/db"), "host.neon.tech");
});

test("argumentos e aspas", () => {
  assert.equal(unquote(' "C:\\pasta" '), "C:\\pasta");
  const a = parseArgs(["--dir", "C:/x", "--copy", "no", "--yes", "--no-serve"]);
  assert.equal(a.dir, "C:/x");
  assert.equal(a.copy, false);
  assert.ok(a.yes && a.noServe);
  assert.deepEqual(a.passthrough, ["--yes", "--no-serve"]);
  assert.throws(() => parseArgs(["--xyz"]), /desconhecido/);
});
