// Consistência do catálogo: toda peça tem o script de setup certo, e cada script e integração aponta para coisas que existem.
// Falhou aqui? Confira juntos o piece.json, o script em scripts/templates/ e a integração do banco (AGENTS.md, seção 7).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { CATALOG, listPieces, loadIntegrations } from "./new-project.mjs";
import { LINKS } from "./links.js";

const pieces = listPieces();
const TEMPLATES_DIR = path.join(CATALOG, "scripts", "templates");
const SCRIPT_KEYS = new Set(["requires", "install", "secrets", "migration", "connect", "verify", "serve", "clean"]);
const load = async (file) => (await import(pathToFileURL(file).href)).default;

// Flags válidas no "if" (as mesmas do @if)
const FLAGS = new Set(["tests", "ci", "docker", "frontend", "backend", "database", "docs", ...pieces.map((p) => p.id)]);
for (const p of pieces) {
  const c = p.json.choice;
  if (c) for (const opt of Object.keys(c.options)) FLAGS.add(`${c.name}-${opt}`);
}
const knownFlag = (cond) => cond === undefined || FLAGS.has(cond.replace(/^!/, ""));

// Todas as variáveis que algum .env.example ou inject do catálogo declara
const envKeys = new Set();
const visitEnv = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() && e.name !== "node_modules") visitEnv(path.join(dir, e.name));
    else if (e.name === ".env.example") for (const m of fs.readFileSync(path.join(dir, e.name), "utf8").matchAll(/^([A-Z_][A-Z0-9_]*)=/gm)) envKeys.add(m[1]);
  }
};
visitEnv(path.join(CATALOG, "TEMPLATES"));
for (const p of pieces) for (const text of Object.values(p.json.inject ?? {})) for (const m of String(text).matchAll(/^([A-Z_][A-Z0-9_]*)=/gm)) envKeys.add(m[1]);

/** Caminho do projeto ("Backend/x", "Database/y") → arquivo da peça no catálogo. */
function pieceFile(rel) {
  const p = pieces.find((x) => x.json.target !== "." && rel.startsWith(x.json.target + "/"));
  return p && path.join(p.dir, rel.slice(p.json.target.length + 1));
}

/** Scripts do package.json da peça, com os que o when.* acrescenta. */
function npmScripts(piece) {
  const pkg = path.join(piece.dir, "package.json");
  const names = new Set(fs.existsSync(pkg) ? Object.keys(JSON.parse(fs.readFileSync(pkg, "utf8")).scripts ?? {}) : []);
  for (const block of Object.values(piece.json.when ?? {})) {
    for (const part of Object.values(block.packageJson ?? {})) for (const s of Object.keys(part.scripts ?? {})) names.add(s);
  }
  return names;
}

test("nome dos scripts: um por peça, com o nome da pasta, e nenhum script sem peça", () => {
  for (const p of pieces) {
    assert.ok(fs.existsSync(path.join(TEMPLATES_DIR, p.layer, `${p.id}.script.js`)), `falta scripts/templates/${p.layer}/${p.id}.script.js`);
  }
  for (const layer of fs.readdirSync(TEMPLATES_DIR, { withFileTypes: true }).filter((e) => e.isDirectory())) {
    for (const f of fs.readdirSync(path.join(TEMPLATES_DIR, layer.name))) {
      const id = f.replace(/\.script\.js$/, "");
      assert.ok(f.endsWith(".script.js"), `scripts/templates/${layer.name}/${f}: o nome precisa terminar em .script.js`);
      assert.ok(pieces.some((p) => p.layer === layer.name && p.id === id), `scripts/templates/${layer.name}/${f} não tem peça em TEMPLATES/${layer.name}/${id}/`);
    }
  }
});

test("script de cada peça: campos, links, flags e comandos que existem", async () => {
  for (const p of pieces) {
    const where = `scripts/templates/${p.layer}/${p.id}.script.js`;
    const s = await load(path.join(TEMPLATES_DIR, p.layer, `${p.id}.script.js`));
    assert.equal(typeof s, "object", `${where}: precisa de export default { ... }`);
    for (const k of Object.keys(s)) assert.ok(SCRIPT_KEYS.has(k), `${where}: campo desconhecido "${k}"`);

    const reqNames = new Set();
    for (const r of s.requires ?? []) {
      assert.ok(r.name && r.check, `${where}: requires sem name/check`);
      assert.ok(LINKS[r.link] || /^https:\/\//.test(r.link ?? ""), `${where}: link "${r.link}" de ${r.name} não está em scripts/links.js`);
      assert.ok(knownFlag(r.if), `${where}: if "${r.if}" desconhecido`);
      reqNames.add(r.name);
    }
    const scripts = npmScripts(p);
    const checkCmd = (cmd, what) => {
      for (const m of cmd.matchAll(/npm --prefix (\S+) (?:run (\S+)|(test))/g)) {
        assert.ok(scripts.has(m[2] ?? m[3]), `${where}: ${what} chama "${m[2] ?? m[3]}", que não existe no package.json da peça`);
      }
      for (const m of cmd.matchAll(/^node (\S+\.m?js)/g)) {
        const file = p.json.target === "." ? path.join(p.dir, m[1]) : pieceFile(m[1]);
        assert.ok(file && fs.existsSync(file), `${where}: ${what} roda ${m[1]}, que não existe na peça`);
      }
    };
    if (p.json.tasks?.install) {
      assert.ok(s.install?.cmd?.startsWith(p.json.tasks.install), `${where}: install.cmd deve usar o tasks.install do piece.json (${p.json.tasks.install})`);
    }
    for (const v of s.verify ?? []) {
      assert.ok(v.name && v.cmd, `${where}: verify sem name/cmd`);
      assert.ok(knownFlag(v.if), `${where}: if "${v.if}" desconhecido`);
      assert.ok(!v.needs || reqNames.has(v.needs), `${where}: needs "${v.needs}" não é um requires`);
      checkCmd(v.cmd, `verify "${v.name}"`);
    }
    for (const t of ["typecheck", "build"]) {
      if (p.json.tasks?.[t]) assert.ok((s.verify ?? []).some((v) => v.cmd.includes(p.json.tasks[t].replace(/^npm --prefix \S+ run /, ""))), `${where}: a peça tem tasks.${t}, mas o verify não roda`);
    }
    if (s.serve) {
      assert.ok(s.serve.name && s.serve.cmd && Number.isInteger(s.serve.port), `${where}: serve precisa de name, cmd e port`);
      assert.ok(!s.serve.needs || reqNames.has(s.serve.needs), `${where}: serve.needs "${s.serve.needs}" não é um requires`);
      checkCmd(s.serve.cmd, "serve");
    }
    for (const k of s.secrets ?? []) {
      assert.ok(knownFlag(k.if), `${where}: if "${k.if}" desconhecido`);
      assert.ok(envKeys.has(k.key), `${where}: a chave ${k.key} não aparece em nenhum .env.example nem inject do catálogo`);
    }
    if (s.migration) {
      assert.ok(s.migration.where && s.migration.files?.length, `${where}: migration precisa de where e files`);
      assert.ok(envKeys.has(s.migration.auto?.key), `${where}: migration.auto.key ${s.migration.auto?.key} não está em nenhum .env.example`);
      for (const f of s.migration.files) {
        const file = pieceFile(f.replace(/\/\*\.sql$/, ""));
        assert.ok(file && fs.existsSync(file), `${where}: migration usa ${f}, que não existe na peça`);
      }
    }
    if (s.connect) assert.equal(typeof s.connect, "function", `${where}: connect precisa ser função`);
    if (p.json.type === "database") assert.ok(s.migration, `${where}: banco sem migration`);
  }
});

test("integrações: todo banco tem a sua, com caso para cada linguagem exigida e adapters que existem", async () => {
  const integrations = await loadIntegrations();
  const dbs = pieces.filter((p) => p.json.type === "database");
  for (const id of Object.keys(integrations)) assert.ok(dbs.some((d) => d.id === id), `scripts/integrations/${id}.integration.js não tem peça de banco`);
  for (const db of dbs) {
    const where = `scripts/integrations/${db.id}.integration.js`;
    const mod = integrations[db.id];
    assert.ok(mod, `falta ${where}`);
    // toda linguagem do catálogo dos tipos em "required" precisa de caso
    for (const other of pieces.filter((p) => (mod.required ?? ["backend"]).includes(p.json.type) && p.json.lang)) {
      assert.ok(mod.cases[`${other.json.type}-${other.json.lang}`], `${where}: falta o caso "${other.json.type}-${other.json.lang}" (peça ${other.id})`);
    }
    // roda cada caso com um ctx de mentira: o adapter que ele copia existe e as dependências são válidas
    for (const [key, fn] of Object.entries(mod.cases)) {
      const piece = pieces.find((p) => `${p.json.type}-${p.json.lang}` === key);
      assert.ok(piece, `${where}: caso "${key}" não casa com nenhuma peça (type-lang)`);
      fn({
        piece: { ...piece, cfg: piece.json }, database: db, flags: {},
        copyAdapter(name) {
          assert.ok(fs.existsSync(path.join(db.dir, "adapters", name)), `${where}: copyAdapter("${name}") mas não existe TEMPLATES/database/${db.id}/adapters/${name}/`);
        },
        addDependencies(target, partial) {
          assert.ok(pieces.some((p) => p.json.target === target), `${where}: addDependencies("${target}") não é a pasta de nenhuma peça`);
          for (const k of Object.keys(partial)) assert.ok(["dependencies", "devDependencies"].includes(k), `${where}: addDependencies com "${k}"`);
        },
      });
    }
  }
});
