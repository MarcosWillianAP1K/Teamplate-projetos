#!/usr/bin/env node
/**
 * npm run new — monta um projeto novo a partir das peças do catálogo.
 *
 * Peças: pastas com `piece.json` dentro de TEMPLATES/{frontend,backend,database,docs,extras}/
 * (pastas que começam com "_" são ignoradas). Front, back e banco: uma peça de cada (ou nenhuma).
 * Docs: cada peça é um sim/não próprio, na ordem do campo "order". O formato do piece.json, dos marcadores
 * (@inject / @if) e dos tokens (__PROJECT_NAME__ ...) está documentado no AGENTS.md da raiz.
 *
 * Depois de copiar, roda as integrações (scripts/integrations/<banco>.integration.js: o client do banco em cada camada)
 * e copia o setup (scripts/setup/ + scripts/templates/<camada>/<id>.script.js) para o projeto: npm run setup.
 *
 * Só usa a biblioteca padrão do Node (>= 20).
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath, pathToFileURL } from "node:url";
import { copySetup, stackScriptPath } from "./setup/lib/copy.js";

export const CATALOG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATES = "TEMPLATES";
const LAYER_DIRS = ["frontend", "backend", "database", "docs", "extras"];
const TYPE_ORDER = ["database", "backend", "frontend", "docs"];
const TYPE_LABEL = { frontend: "Frontend", backend: "Backend", database: "Banco de dados", docs: "Docs" };
const OPTIONS = ["tests", "ci", "docker"];
const META_FILES = new Set(["piece.json", "AGENTS.md", "CLAUDE.md", "ci.job.yml"]);
const SKIP_DIRS = new Set(["node_modules", "dist", "build", "coverage", ".git"]);
const BINARY_EXT = new Set([".png", ".jpg", ".jpeg", ".gif", ".ico", ".webp", ".woff", ".woff2", ".ttf", ".pdf", ".zip"]);

/** Integrações: { <id do banco>: módulo } de scripts/integrations/*.integration.js */
export async function loadIntegrations(dir = path.join(CATALOG, "scripts", "integrations")) {
  const out = {};
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".integration.js")).sort()) {
    const mod = (await import(pathToFileURL(path.join(dir, f)).href)).default;
    if (!mod?.database || !mod.cases) throw new Error(`scripts/integrations/${f}: precisa exportar { database, cases }.`);
    out[mod.database] = mod;
  }
  return out;
}
const INTEGRATIONS = await loadIntegrations();

// ---------------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------------

export function slugify(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Nome da pasta do projeto: como o usuário escreveu, com "-" no lugar de espaços e sem os caracteres que o Windows recusa. */
export function folderName(name) {
  return name.trim().replace(/[<>:"/\\|?*\x00-\x1f]/g, "").replace(/\s+/g, "-").replace(/[.-]+$/, "");
}

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function deepMerge(target, source) {
  const out = { ...target };
  for (const [k, v] of Object.entries(source ?? {})) {
    out[k] = isObject(v) && isObject(out[k]) ? deepMerge(out[k], v) : v;
  }
  return out;
}

const sortKeys = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));
const readText = (file) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");

function walk(dir, base = dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full, base));
    else files.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return files;
}

const matchesAny = (rel, list = []) => list.some((p) => rel === p || rel.startsWith(p.replace(/\/$/, "") + "/"));

// ---------------------------------------------------------------------------
// Peças
// ---------------------------------------------------------------------------

/** Lista as peças do catálogo: [{ id, dir, json }] */
export function listPieces(catalog = CATALOG) {
  const pieces = [];
  for (const layer of LAYER_DIRS) {
    const layerDir = path.join(catalog, TEMPLATES, layer);
    if (!fs.existsSync(layerDir)) continue;
    for (const entry of fs.readdirSync(layerDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
      const file = path.join(layerDir, entry.name, "piece.json");
      if (!fs.existsSync(file)) continue;
      const json = JSON.parse(readText(file));
      if (!TYPE_ORDER.includes(json.type)) throw new Error(`${file}: "type" inválido (${json.type}). Use ${TYPE_ORDER.join(", ")}.`);
      if (!json.target) throw new Error(`${file}: falta "target".`);
      if (json.choice && !(json.choice.default in (json.choice.options ?? {}))) throw new Error(`${file}: "choice.default" precisa ser uma das "choice.options".`);
      pieces.push({ id: entry.name, layer, dir: path.join(layerDir, entry.name), json });
    }
  }
  return pieces.sort((a, b) => (a.json.order ?? 0) - (b.json.order ?? 0) || a.id.localeCompare(b.id));
}

/** "Projeto, Sprints, Tasks (Jira)" ou "não". */
function docsSummary(selected) {
  const docs = selected.filter((p) => p.json.type === "docs");
  return docs.length ? docs.map((p) => p.json.label + (p.choiceLabel ? ` (${p.choiceLabel})` : "")).join(", ") : "não";
}

/** Aplica os blocos "when" do piece.json cujas opções estão todas ligadas (ex.: "tests+docker", "board-jira"). */
function effectivePiece(json, flags) {
  let out = { ...json };
  for (const [key, partial] of Object.entries(json.when ?? {})) {
    const keys = key.split("+");
    for (const k of keys) if (!(k in flags)) throw new Error(`piece.json: chave "when.${key}" desconhecida. Use ${Object.keys(flags).join(", ")}.`);
    if (keys.every((k) => flags[k])) out = deepMerge(out, partial);
  }
  delete out.when;
  return out;
}

// ---------------------------------------------------------------------------
// Marcadores e tokens
// ---------------------------------------------------------------------------

const RE_IF = /^\s*(?:#|\/\/|<!--)\s*@if\s+(!?[a-z][a-z0-9-]*)\s*(?:-->)?\s*$/;
const RE_ENDIF = /^\s*(?:#|\/\/|<!--)\s*@endif\s*(?:-->)?\s*$/;
const RE_INJECT = /^(\s*)(?:#|\/\/|<!--)\s*@inject\s+([A-Z0-9_]+)\s*(?:-->)?\s*$/;

/** Resolve @if/@endif e @inject linha a linha. Repete até não sobrar marcador (conteúdo injetado pode ter marcadores). */
export function processMarkers(text, flags, inject, where = "texto") {
  for (let round = 0; round < 5; round++) {
    const out = [];
    const stack = [];
    let changed = false;
    for (const line of text.split("\n")) {
      const mIf = line.match(RE_IF);
      if (mIf) {
        const neg = mIf[1].startsWith("!");
        const name = mIf[1].replace("!", "");
        if (!(name in flags)) throw new Error(`${where}: "@if ${mIf[1]}" usa uma opção desconhecida. Use ${Object.keys(flags).join(", ")}.`);
        const parentOn = stack.every(Boolean);
        stack.push(parentOn && (neg ? !flags[name] : Boolean(flags[name])));
        changed = true;
        continue;
      }
      if (RE_ENDIF.test(line)) {
        if (!stack.length) throw new Error(`${where}: "@endif" sem "@if".`);
        stack.pop();
        changed = true;
        continue;
      }
      if (!stack.every(Boolean)) continue;
      const mInj = line.match(RE_INJECT);
      if (mInj) {
        changed = true;
        for (const value of inject[mInj[2]] ?? []) {
          for (const l of value.split("\n")) out.push(l === "" ? "" : mInj[1] + l);
        }
        continue;
      }
      out.push(line);
    }
    if (stack.length) throw new Error(`${where}: "@if" sem "@endif".`);
    text = out.join("\n");
    if (!changed) break;
  }
  return text;
}

function replaceTokens(text, project, isJson) {
  const esc = (s) => (isJson ? JSON.stringify(s).slice(1, -1) : s);
  return text
    .replaceAll("__PROJECT_NAME__", esc(project.name))
    .replaceAll("__PROJECT_SLUG__", project.slug)
    .replaceAll("__PROJECT_SNAKE__", project.snake);
}

/** Desce um nível os títulos markdown (# → ##), sem mexer dentro de blocos de código. */
export function demoteHeadings(md) {
  let inFence = false;
  return md
    .split("\n")
    .map((line) => {
      if (/^\s*```/.test(line)) inFence = !inFence;
      return !inFence && /^#{1,5} /.test(line) ? "#" + line : line;
    })
    .join("\n");
}

// ---------------------------------------------------------------------------
// Geração
// ---------------------------------------------------------------------------

/**
 * Gera o projeto em options.dest (que não pode existir com conteúdo).
 * options: { name, dest, frontend, backend, database, docs, tests, ci, docker, catalog? }
 * frontend/backend/database/docs: id da peça ou null (Nenhum).
 * Retorna { dest, files, pending, project }.
 */
export function generate(options) {
  const catalog = options.catalog ?? CATALOG;
  const name = String(options.name ?? "").trim();
  const slug = slugify(name);
  if (!slug) throw new Error("O nome do projeto precisa ter ao menos uma letra ou número.");
  const project = { name, slug, snake: slug.replaceAll("-", "_") };
  const dest = path.resolve(options.dest);
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) {
    throw new Error(`A pasta ${dest} já existe e não está vazia. Nada foi escrito.`);
  }

  // Peças escolhidas, na ordem banco → back → front → docs
  const all = listPieces(catalog);
  const selected = [];
  for (const type of TYPE_ORDER) {
    // Docs aceita várias peças (lista de ids); as outras camadas, uma só.
    const ids = [].concat(options[type] ?? []).filter(Boolean);
    const ofType = all.filter((p) => p.json.type === type);
    for (const id of ids) {
      if (!ofType.some((p) => p.id === id)) throw new Error(`Peça "${id}" não encontrada para ${TYPE_LABEL[type]}. Disponíveis: ${ofType.map((p) => p.id).join(", ") || "nenhuma"}.`);
    }
    if (type !== "docs" && ids.length > 1) throw new Error(`${TYPE_LABEL[type]}: escolha uma peça só.`);
    selected.push(...ofType.filter((p) => ids.includes(p.id)));
  }
  const has = (type) => selected.some((p) => p.json.type === type);
  // Flags dos @if e "when": opções, camadas, o id de cada peça do catálogo e "<choice>-<opção>" (ex.: board-jira).
  const flags = {
    tests: Boolean(options.tests), ci: Boolean(options.ci), docker: Boolean(options.docker),
    frontend: has("frontend"), backend: has("backend"), database: has("database"), docs: has("docs"),
  };
  for (const p of all) flags[p.id] = selected.includes(p);
  for (const p of all) for (const opt of Object.keys(p.json.choice?.options ?? {})) flags[`${p.json.choice.name}-${opt}`] = false;
  for (const p of selected.filter((x) => x.json.choice)) {
    const { name: choiceName, options: choiceOptions, default: fallback } = p.json.choice;
    const value = options.choices?.[choiceName] ?? fallback;
    if (!(value in choiceOptions)) throw new Error(`${choiceName}: "${value}" não existe. Opções: ${Object.keys(choiceOptions).join(", ")}.`);
    flags[`${choiceName}-${value}`] = true;
    p.choiceLabel = choiceOptions[value];
  }
  for (const p of selected) p.cfg = effectivePiece(p.json, flags);

  // 1) Plano de arquivos: destino relativo → origem (absoluta) ou conteúdo
  const plan = new Map();
  const add = (rel, entry) => {
    if (plan.has(rel)) throw new Error(`Duas peças querem escrever o mesmo arquivo: ${rel}. Ajuste o "exclude" de uma delas.`);
    plan.set(rel, entry);
  };
  const baseFiles = path.join(catalog, TEMPLATES, "base", "files");
  for (const rel of walk(baseFiles)) add(rel, { src: path.join(baseFiles, rel) });

  const pending = [];
  const targetOf = (p) => (p.cfg.target === "." ? "" : p.cfg.target + "/");
  for (const p of selected) {
    const { cfg } = p;
    const skipDirs = ["adapters", cfg.docker && "docker"].filter(Boolean);
    for (const rel of walk(p.dir)) {
      if (META_FILES.has(rel) || matchesAny(rel, skipDirs) || matchesAny(rel, cfg.exclude)) continue;
      if (!flags.docker && matchesAny(rel, cfg.dockerFiles)) continue;
      if (!flags.tests && matchesAny(rel, cfg.testFiles)) continue;
      if (Object.entries(cfg.onlyIf ?? {}).some(([flag, list]) => !flags[flag] && matchesAny(rel, list))) continue;
      add(targetOf(p) + rel, { src: path.join(p.dir, rel) });
    }
    for (const flag of Object.keys(cfg.onlyIf ?? {})) {
      if (!(flag in flags)) throw new Error(`${p.id}/piece.json: "onlyIf.${flag}" usa uma opção desconhecida.`);
    }
  }

  // Integrações: a cola de cada banco com as camadas escolhidas (scripts/integrations/<banco>.integration.js)
  const integrations = options.integrations ?? INTEGRATIONS;
  const extraPackageJson = []; // [{ target, partial }] mesclado depois de escrever
  for (const db of selected.filter((p) => p.cfg.type === "database")) {
    const mod = integrations[db.id];
    for (const other of selected.filter((p) => p !== db && p.cfg.lang)) {
      const key = `${other.cfg.type}-${other.cfg.lang}`;
      const fn = mod?.cases?.[key];
      if (!fn) {
        if ((mod?.required ?? ["backend"]).includes(other.cfg.type)) {
          pending.push(`O banco "${db.id}" não tem integração para "${key}" (${other.id}): crie o caso "${key}" em scripts/integrations/${db.id}.integration.js.`);
        }
        continue;
      }
      fn({
        piece: other, database: db, flags,
        copyAdapter(name) {
          const from = path.join(db.dir, "adapters", name);
          if (!fs.existsSync(from)) throw new Error(`scripts/integrations/${db.id}.integration.js: não existe TEMPLATES/database/${db.id}/adapters/${name}/.`);
          for (const rel of walk(from)) add(targetOf(other) + rel, { src: path.join(from, rel) });
        },
        addDependencies(target, partial) { extraPackageJson.push({ target, partial }); },
      });
    }
  }

  // Script de setup de cada peça (scripts/templates/<camada>/<id>.script.js): obrigatório
  for (const p of selected) {
    if (!fs.existsSync(stackScriptPath(catalog, p.layer, p.id))) throw new Error(`Falta o script da stack: scripts/templates/${p.layer}/${p.id}.script.js (copie scripts/templates/_nova-peca.script.js).`);
  }

  // 2) Injeções declaradas pelas peças
  const inject = {};
  for (const p of selected) {
    for (const [k, v] of Object.entries(p.cfg.inject ?? {})) (inject[k] ??= []).push(v);
  }

  // 3) package.json da raiz
  const rootPkg = JSON.parse(readText(path.join(catalog, TEMPLATES, "base", "package.template.json")));
  const scripts = {};
  const devs = [];
  const aggregate = { install: [], build: [], typecheck: [], test: [] };
  for (const p of selected) {
    for (const [task, cmd] of Object.entries(p.cfg.tasks ?? {})) {
      scripts[`${task}:${p.cfg.type}`] = cmd;
      if (task === "dev") devs.push(p.cfg.type);
      else if (aggregate[task]) aggregate[task].push(`npm run ${task}:${p.cfg.type}`);
    }
  }
  const head = {};
  if (aggregate.install.length) head["install:all"] = [...(devs.length > 1 ? ["npm install"] : []), ...aggregate.install].join(" && ");
  if (devs.length === 1) head.dev = `npm run dev:${devs[0]}`;
  if (devs.length > 1) {
    head.dev = `concurrently -n "${devs.join(",")}" -c "${["blue", "green", "magenta"].slice(0, devs.length).join(",")}" ${devs.map((d) => `"npm run dev:${d}"`).join(" ")}`;
    rootPkg.devDependencies = { concurrently: "^9.1.2" };
  }
  for (const task of ["build", "typecheck", "test"]) if (aggregate[task].length) head[task] = aggregate[task].join(" && ");
  const extra = {};
  for (const p of selected) Object.assign(extra, p.cfg.rootScripts ?? {});
  if (flags.docker) {
    Object.assign(extra, {
      "docker:up": "docker compose up --build -d",
      "docker:down": "docker compose down",
      "docker:logs": "docker compose logs -f",
    });
  }
  rootPkg.scripts = { setup: "node scripts/setup/setup.js", ...head, ...scripts, ...extra };
  add("package.json", { content: JSON.stringify(rootPkg, null, 2) + "\n" });

  // 4) docker-compose
  const base = (...p) => readText(path.join(catalog, TEMPLATES, "base", ...p));
  const fragments = (key) => selected.filter((p) => p.cfg.docker?.[key]).map((p) => readText(path.join(p.dir, p.cfg.docker[key])).trimEnd());
  const serviceNames = [];
  if (flags.docker) {
    const services = fragments("services");
    if (services.length) {
      for (const s of services) for (const m of processMarkers(s, flags, inject).matchAll(/^ {2}([a-z][\w-]*):\s*$/gm)) serviceNames.push(m[1]);
      const volumes = fragments("volumes");
      let compose = base("compose", "head.yml") + services.join("\n\n") + "\n\n";
      if (volumes.length) compose += "volumes:\n" + volumes.join("\n") + "\n\n";
      compose += base("compose", "networks.yml");
      add("docker-compose.yml", { content: compose });
      const overrides = fragments("override");
      if (overrides.length) add("docker-compose.override.yml", { content: base("compose", "override-head.yml") + overrides.join("\n\n") + "\n" });
    }
  }

  // 5) CI do GitHub
  const ciJobs = [];
  if (flags.ci) {
    const jobs = selected.filter((p) => p.cfg.ci).map((p) => readText(path.join(p.dir, p.cfg.ci)).trimEnd());
    if (flags.docker && serviceNames.length) jobs.push(base("ci", "docker.yml").trimEnd());
    const ciText = processMarkers(base("ci", "head.yml") + jobs.join("\n\n") + "\n", flags, inject, "ci.yml");
    for (const m of ciText.matchAll(/^ {2}([a-z][\w-]*):\n {4}name: "([^"]+)"/gm)) ciJobs.push(m);
    if (ciJobs.length) add(".github/workflows/ci.yml", { content: ciText });
  }

  // 6) Textos gerados
  const yesNo = (v) => (v ? "sim" : "não");
  const pieceOf = (type) => selected.find((p) => p.cfg.type === type);
  inject.STACK_TABLE = [[
    "| Camada | Escolha |",
    "|---|---|",
    ...TYPE_ORDER.slice(0, 3).reverse().map((t) => `| ${TYPE_LABEL[t]} | ${pieceOf(t) ? `${pieceOf(t).cfg.label} (\`${pieceOf(t).id}\`)` : "nenhum"} |`),
    `| Docs | ${docsSummary(selected)} |`,
    `| Testes automatizados | ${yesNo(flags.tests)} |`,
    `| CI/CD (GitHub Actions) | ${yesNo(ciJobs.length > 0)} |`,
    `| Docker | ${yesNo(serviceNames.length > 0)} |`,
  ].join("\n")];

  const tree = [`${slug}/`];
  const treeItems = [];
  for (const t of ["frontend", "backend", "database"]) if (pieceOf(t)) treeItems.push([`${pieceOf(t).cfg.target}/`, pieceOf(t).cfg.label]);
  if (flags.docs) treeItems.push(["docs/", `Documentação: ${docsSummary(selected)}`]);
  if (plan.has("mkdocs.yml")) treeItems.push(["mkdocs.yml", "Configuração do site de docs"]);
  treeItems.push([".github/", ciJobs.length ? "Templates de issue/PR e workflows/ci.yml" : "Templates de issue e PR"]);
  if (serviceNames.length) treeItems.push(["docker-compose.yml", "Orquestra os containers"], ["docker-compose.override.yml", "Hot-reload em desenvolvimento"]);
  treeItems.push(["AGENTS.md", "Arquitetura e regras do projeto"], ["CLAUDE.md", "Aponta para o AGENTS.md"], ["README.md", "Como rodar"], ["package.json", "Scripts da raiz"]);
  const width = Math.max(...treeItems.map(([n]) => n.length)) + 2;
  treeItems.forEach(([n, d], i) => tree.push(`${i === treeItems.length - 1 ? "└──" : "├──"} ${n.padEnd(width)}# ${d}`));
  inject.PROJECT_TREE = ["```text\n" + tree.join("\n") + "\n```"];

  const scriptRows = Object.entries(rootPkg.scripts);
  inject.COMMANDS_TABLE = [scriptRows.length
    ? ["| Comando | O que roda |", "|---|---|", ...scriptRows.map(([k, v]) => `| \`npm run ${k}\` | \`${v.replaceAll("|", "\\|")}\` |`)].join("\n")
    : "Nenhum script na raiz."];

  const run = ["1. Configure tudo: `npm run setup` (programas, `.env`, bibliotecas, chaves, migrations e testes padrão; pode rodar de novo quando quiser)."];
  if (rootPkg.scripts.dev) run.push(`${run.length + 1}. Rode em modo desenvolvimento: \`npm run dev\`.`);
  if (serviceNames.length) run.push(`${run.length + 1}. Ou rode tudo em Docker: \`docker compose up --build\`.`);
  inject.README_RUN = [run.length ? run.join("\n") : "Veja os comandos abaixo."];
  if (!inject.README_URLS) inject.README_URLS = ["- Nenhum serviço web neste projeto."];

  inject.CI_JOBS_LIST = [ciJobs.map((m) => `  - \`${m[1]}\` — ${m[2]}`).join("\n")];
  inject.DOCKER_SERVICES_LIST = [serviceNames.map((s) => `  - \`${s}\``).join("\n")];

  // 7) AGENTS.md (arquitetura completa), CLAUDE.md e docs/architecture.md
  const parts = [];
  for (const t of ["backend", "frontend", "database"]) if (pieceOf(t)) parts.push(readText(path.join(pieceOf(t).dir, "AGENTS.md")));
  if (flags.tests) parts.push(base("agents", "tests.md"));
  if (ciJobs.length) parts.push(base("agents", "ci.md"));
  if (serviceNames.length) parts.push(base("agents", "docker.md"));
  for (const p of selected.filter((x) => x.cfg.type === "docs")) parts.push(readText(path.join(p.dir, "AGENTS.md")));
  parts.push(base("agents", "commands.md"));
  const arch = [base("agents", "overview.md").trimEnd(), ...parts.map((p) => demoteHeadings(p.trimEnd()))].join("\n\n---\n\n") + "\n";
  inject.ARCHITECTURE = [arch];
  add("AGENTS.md", { content: base("agents", "final-check.md") + "\n" + arch });
  add("CLAUDE.md", { content: base("claude.template.md") });

  // 9) Escreve tudo, aplicando marcadores e tokens
  fs.mkdirSync(dest, { recursive: true });
  for (const [rel, entry] of plan) {
    const out = path.join(dest, ...rel.split("/"));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (entry.src && (BINARY_EXT.has(path.extname(rel).toLowerCase()) || fs.readFileSync(entry.src).subarray(0, 8000).includes(0))) {
      fs.copyFileSync(entry.src, out);
      continue;
    }
    fs.writeFileSync(out, entry.content ?? readText(entry.src));
  }

  // package.json de cada pasta: dependências que outras peças e as integrações declaram
  const merges = [...selected.flatMap((p) => Object.entries(p.cfg.packageJson ?? {})), ...extraPackageJson.map((x) => [x.target, x.partial])];
  {
    for (const [target, partial] of merges) {
      const file = path.join(dest, target, "package.json");
      if (!fs.existsSync(file)) continue; // a camada não foi escolhida
      const pkg = deepMerge(JSON.parse(readText(file)), partial);
      for (const k of ["dependencies", "devDependencies"]) if (pkg[k]) pkg[k] = sortKeys(pkg[k]);
      fs.writeFileSync(file, JSON.stringify(pkg, null, 2) + "\n");
    }
  }

  for (const rel of plan.keys()) {
    const file = path.join(dest, ...rel.split("/"));
    if (BINARY_EXT.has(path.extname(rel).toLowerCase())) continue;
    const raw = fs.readFileSync(file);
    if (raw.subarray(0, 8000).includes(0)) continue;
    const text = processMarkers(raw.toString("utf8"), flags, inject, rel);
    fs.writeFileSync(file, replaceTokens(text, project, rel.endsWith(".json")));
  }

  // Setup do projeto: scripts/setup/ + o script de cada peça + project.json (npm run setup)
  const setupProject = {
    name, slug,
    pieces: selected.map((p) => ({ id: p.id, layer: p.layer, type: p.cfg.type, target: p.cfg.target, label: p.cfg.label })),
    flags,
  };
  copySetup({ catalog, root: dest, project: setupProject });

  return { dest, files: [...plan.keys()].sort(), pending, project: setupProject };
}

// ---------------------------------------------------------------------------
// Linha de comando
// ---------------------------------------------------------------------------

/** Tira espaços e aspas das pontas ("C:\pasta" colado do Explorer vira C:\pasta). */
export const unquote = (value) => String(value ?? "").trim().replace(/^["']+|["']+$/g, "").trim();

/**
 * Pasta do projeto: <dir>/<folderName>. dir é um caminho completo da máquina (C:\Users\voce\Desktop, /home/voce, ~/projetos).
 * Vazio: meus-projetos/ do catálogo. Caminho relativo é recusado, para nunca criar dentro do catálogo por engano.
 */
export function resolveDest(name, dir, catalog = CATALOG) {
  let parent = unquote(dir);
  if (!parent) return path.join(catalog, "meus-projetos", folderName(name));
  if (parent === "~" || /^~[\\/]/.test(parent)) parent = path.join(os.homedir(), parent.slice(1));
  if (!path.isAbsolute(parent)) {
    throw new Error(`Use o caminho completo da pasta (ex.: C:\\Users\\voce\\Desktop). Recebi "${parent}".`);
  }
  return path.join(path.resolve(parent), folderName(name));
}

/** Confere o destino na hora: a pasta escolhida existe e a do projeto não tem arquivos. Devolve a mensagem de sucesso. */
export function checkDest(dest) {
  const parent = path.dirname(dest);
  if (!fs.existsSync(parent)) throw new Error(`✖ A pasta não existe: ${parent}. Confira o caminho.`);
  if (!fs.statSync(parent).isDirectory()) throw new Error(`✖ O caminho não é uma pasta: ${parent}.`);
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) {
    throw new Error(`✖ Já existe ${dest} com arquivos. Escolha outra pasta ou outro nome de projeto.`);
  }
  return `✔ Pasta encontrada: ${parent}\n   O projeto será criado em: ${dest}`;
}

export function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const m = argv[i].match(/^--([a-z][a-z-]*)(?:=(.*))?$/);
    if (!m) throw new Error(`Argumento inválido: ${argv[i]}`);
    if (m[2] !== undefined) args[m[1]] = m[2];
    else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith("--")) args[m[1]] = argv[++i];
    else args[m[1]] = "yes";
  }
  return args;
}

const NONE = new Set(["none", "nenhum", "0", "n", "no", "nao", "não", ""]);
const YES = new Set(["yes", "sim", "s", "y", "true", "1"]);
const toBool = (v, flag) => {
  const s = String(v).toLowerCase();
  if (YES.has(s)) return true;
  if (NONE.has(s)) return false;
  throw new Error(`--${flag}: use sim ou não (recebi "${v}").`);
};

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const pieces = listPieces();
  const ofType = (t) => pieces.filter((p) => p.json.type === t);
  const interactive = !args.name;
  const rl = interactive ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null;
  // Iterador em vez de rl.question: guarda as linhas que chegam antes da pergunta (entrada por pipe).
  const lines = rl?.[Symbol.asyncIterator]();
  const ask = async (q) => {
    if (!lines) return "";
    // Pergunta numa linha e "> " na de baixo, dado ao readline: assim o Backspace não apaga a pergunta.
    console.log(q.trimEnd());
    rl.setPrompt("> ");
    rl.prompt();
    const next = await lines.next();
    if (next.done) throw new Error("Entrada encerrada antes de responder todas as perguntas.");
    return next.value.trim();
  };

  try {
    if (interactive) console.log("\n=== Novo projeto a partir do catálogo ===\n");
    let name = unquote(args.name);
    while (!slugify(name)) name = unquote(await ask("1. Nome do projeto (ex.: Black Ember): "));

    let dest;
    for (;;) {
      const dir = args.dir ?? (interactive ? await ask("2. Caminho completo da pasta onde criar (ex.: C:\\Users\\voce\\Desktop; Enter = meus-projetos/ do catálogo): ") : "");
      try {
        dest = resolveDest(name, dir);
        console.log(`   ${checkDest(dest)}`);
        break;
      } catch (err) {
        if (args.dir !== undefined) throw err;
        console.log(`   ${err.message}`);
      }
    }

    const choose = async (type, n) => {
      const list = ofType(type);
      if (args[type] !== undefined) {
        const v = String(args[type]);
        if (NONE.has(v.toLowerCase())) return null;
        if (!list.some((p) => p.id === v)) throw new Error(`--${type}: "${v}" não existe. Opções: ${list.map((p) => p.id).join(", ")} ou none.`);
        return v;
      }
      if (!interactive) return null;
      console.log(`\n${n}. ${TYPE_LABEL[type]}:`);
      list.forEach((p, i) => console.log(`   ${i + 1}) ${p.id} — ${p.json.label}`));
      console.log("   0) Nenhum");
      for (;;) {
        const a = await ask("   Escolha: ");
        const i = Number(a);
        if (a !== "" && Number.isInteger(i) && i >= 0 && i <= list.length) return i === 0 ? null : list[i - 1].id;
        console.log("   Opção inválida.");
      }
    };
    const yesNo = async (flag, q) => {
      if (args[flag] !== undefined) return toBool(args[flag], flag);
      if (!interactive) return false;
      for (;;) {
        const a = (await ask(q)).toLowerCase();
        if (YES.has(a)) return true;
        if (NONE.has(a) && a !== "") return false;
        console.log("   Responda s ou n.");
      }
    };

    let n = 2;
    const frontend = await choose("frontend", ++n);
    const backend = await choose("backend", ++n);
    const database = await choose("database", ++n);

    // Docs: um sim/não por peça (--<id> yes|no). "--docs yes|no" vale para todas de uma vez.
    const docs = [];
    const choices = {};
    if (interactive) console.log();
    for (const p of ofType("docs")) {
      const flag = args[p.id] !== undefined ? p.id : "docs";
      if (!(await yesNo(flag, `${++n}. ${p.json.question ?? `Incluir ${p.json.label}?`} (s/n): `))) continue;
      docs.push(p.id);
      const c = p.json.choice;
      if (!c) continue;
      if (args[c.name] !== undefined) {
        if (!(args[c.name] in c.options)) throw new Error(`--${c.name}: "${args[c.name]}" não existe. Opções: ${Object.keys(c.options).join(", ")}.`);
        choices[c.name] = args[c.name];
      } else if (interactive) {
        const keys = Object.keys(c.options);
        console.log(`   ${n}.1 ${c.question}:`);
        keys.forEach((k, i) => console.log(`      ${i + 1}) ${c.options[k]}`));
        for (;;) {
          const a = await ask(`      Escolha (Enter = ${c.options[c.default]}): `);
          const i = Number(a);
          if (a === "") { choices[c.name] = c.default; break; }
          if (Number.isInteger(i) && i >= 1 && i <= keys.length) { choices[c.name] = keys[i - 1]; break; }
          console.log("      Opção inválida.");
        }
      }
    }
    const tests = await yesNo("tests", `${++n}. Incluir testes automatizados (back, front e banco)? (s/n): `);
    const ci = await yesNo("ci", `${++n}. Incluir CI/CD do GitHub (Actions)? (s/n): `);
    const docker = await yesNo("docker", `${++n}. Usar Docker? (s/n): `);

    const options = { name, dest, frontend, backend, database, docs, choices, tests, ci, docker };
    const docsText = docs.map((id) => {
      const c = ofType("docs").find((p) => p.id === id).json.choice;
      return c ? `${id} (${c.options[choices[c.name] ?? c.default]})` : id;
    }).join(", ") || "nenhum";
    console.log("\nResumo:");
    console.log(`  Projeto:  ${name}`);
    console.log(`  Pasta:    ${dest}`);
    console.log(`  Frontend: ${frontend ?? "nenhum"}`);
    console.log(`  Backend:  ${backend ?? "nenhum"}`);
    console.log(`  Banco:    ${database ?? "nenhum"}`);
    console.log(`  Docs:     ${docsText}`);
    console.log(`  Testes: ${tests ? "sim" : "não"} | CI: ${ci ? "sim" : "não"} | Docker: ${docker ? "sim" : "não"}`);
    if (interactive && !(await yesNo("confirm", `\n${++n}. Criar o projeto? (s/n): `))) {
      console.log("Cancelado. Nada foi escrito.");
      return;
    }

    const result = generate(options);
    console.log(`\nProjeto criado em: ${result.dest}`);
    if (result.pending.length) {
      console.log("\nAvisos (combinação sem integração mapeada):");
      for (const p of result.pending) console.log(`  - ${p}`);
    }

    // Setup: programas, .env, bibliotecas, chaves e testes. Roda o setup que foi copiado para o projeto.
    const setupNow = await yesNo("setup", `\n${++n}. Configurar o projeto agora (npm run setup)? (s/n): `);
    if (!setupNow) {
      console.log(`\nQuando quiser configurar:\n  cd "${result.dest}"\n  npm run setup\n`);
      return;
    }
    rl?.close(); // o setup usa o terminal
    const res = spawnSync(process.execPath, [path.join(result.dest, "scripts", "setup", "setup.js"), ...(interactive ? [] : ["--yes", "--no-serve"])], { stdio: "inherit", cwd: result.dest });
    process.exitCode = res.status ?? 1;
  } finally {
    rl?.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(`\nErro: ${err.message}`);
    process.exitCode = 1;
  });
}
