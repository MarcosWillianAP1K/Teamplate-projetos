// Testes do gerador: node --test scripts/
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { CATALOG, checkDest, demoteHeadings, generate, listPieces, processMarkers, resolveDest, slugify } from "./new-project.mjs";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "catalogo-"));
const ALL = { frontend: "react-vite-tailwind-ts", backend: "node-express-ts-mvc", docs: ["docs-projeto", "docs-sprints", "docs-tasks"], tests: true, ci: true, docker: true };

function gen(options) {
  const dest = path.join(tmp(), "projeto");
  generate({ name: "Black Ember", dest, ...options });
  const files = (dir = dest, base = dest) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? files(path.join(dir, e.name), base) : [path.relative(base, path.join(dir, e.name)).split(path.sep).join("/")],
    );
  const read = (rel) => fs.readFileSync(path.join(dest, rel), "utf8");
  return { dest, list: files(), read, exists: (rel) => fs.existsSync(path.join(dest, rel)) };
}

test("slugify e pasta de destino", () => {
  assert.equal(slugify("  Black Ember! "), "black-ember");
  assert.equal(slugify("Ação São João"), "acao-sao-joao");
  assert.equal(resolveDest("Black Ember", ""), path.join(CATALOG, "meus-projetos", "black-ember"));
  const desktop = path.join(os.homedir(), "Desktop");
  assert.equal(resolveDest("Black Ember", desktop), path.join(desktop, "black-ember"));
  assert.equal(resolveDest("Black Ember", `"${desktop}"`), path.join(desktop, "black-ember"), "aspas de quem colou o caminho");
  assert.equal(resolveDest("Black Ember", ` '${desktop}' `), path.join(desktop, "black-ember"));
  assert.equal(resolveDest("Black Ember", "~/Desktop"), path.join(os.homedir(), "Desktop", "black-ember"));
  assert.throws(() => resolveDest("Black Ember", "../apps"), /caminho completo/);
  assert.throws(() => resolveDest("Black Ember", "Desktop"), /caminho completo/);
});

test("checkDest: diz se a pasta existe e recusa projeto já com arquivos", () => {
  const parent = tmp();
  assert.match(checkDest(path.join(parent, "novo")), /✔ Pasta encontrada/);
  assert.throws(() => checkDest(path.join(parent, "nao-existe", "novo")), /A pasta não existe/);
  fs.writeFileSync(path.join(parent, "arquivo.txt"), "x");
  assert.throws(() => checkDest(path.join(parent, "arquivo.txt", "novo")), /não é uma pasta/);
  fs.mkdirSync(path.join(parent, "cheio"));
  fs.writeFileSync(path.join(parent, "cheio", "a.txt"), "x");
  assert.throws(() => checkDest(path.join(parent, "cheio")), /Já existe/);
});

test("marcadores: @if aninhado, negação, @inject com indentação e erros", () => {
  const flags = { tests: true, docker: false };
  const txt = ["a", "  # @if tests", "  b", "  # @if !docker", "  c", "  # @endif", "  # @endif", "    # @inject X", "z"].join("\n");
  assert.equal(processMarkers(txt, flags, { X: ["l1\nl2"] }), "a\n  b\n  c\n    l1\n    l2\nz");
  assert.throws(() => processMarkers("# @if foo\n# @endif", flags, {}), /opção desconhecida/);
  assert.throws(() => processMarkers("# @if tests", flags, {}), /sem "@endif"/);
});

test("demoteHeadings não mexe dentro de bloco de código", () => {
  assert.equal(demoteHeadings("# A\n```\n# fora\n```\n## B"), "## A\n```\n# fora\n```\n### B");
});

test("toda peça tem piece.json, INTEGRATION.md, AGENTS.md e CLAUDE.md", () => {
  for (const p of listPieces()) {
    for (const f of ["INTEGRATION.md", "AGENTS.md", "CLAUDE.md"]) assert.ok(fs.existsSync(path.join(p.dir, f)), `${p.id} sem ${f}`);
  }
});

test("Postgres + tudo: nome trocado, nada de marcador sobrando, AGENTS completo", () => {
  const p = gen({ ...ALL, database: "postgres-docker" });
  for (const rel of p.list.filter((f) => f !== "INTEGRATION-ALL.md")) {
    assert.doesNotMatch(p.read(rel), /__PROJECT_|@inject|@if |@endif/, rel);
  }
  assert.equal(JSON.parse(p.read("Backend/package.json")).name, "black-ember-backend");
  assert.ok(JSON.parse(p.read("Backend/package.json")).dependencies.pg);
  assert.match(p.read("Backend/.env.example"), /DB_NAME=black_ember_db/);
  assert.ok(p.exists("Backend/core/database/postgres.client.ts"));
  assert.match(p.read("docker-compose.yml"), /DB_HOST: postgres/);
  assert.match(p.read("Frontend/index.html"), /<title>Black Ember<\/title>/);
  const agents = p.read("AGENTS.md");
  for (const s of ["integration:start", "Arquitetura do Backend", "Arquitetura do Frontend", "Arquitetura do Banco (PostgreSQL)",
    "Testes automatizados — siga assim", "CI/CD (GitHub Actions)", "Docker — siga assim", "Docs do projeto — siga assim", "Sprints — siga assim", "Tasks e cards — siga assim", "GitHub Projects", "Comandos do dia a dia"]) {
    assert.ok(agents.includes(s), `AGENTS.md sem "${s}"`);
  }
  assert.match(p.read("CLAUDE.md"), /@AGENTS\.md/);
  const arch = p.read("docs/architecture.md");
  assert.ok(arch.includes("Arquitetura do Backend") && !arch.includes("integration:start"));
  assert.ok(p.exists("INTEGRATION-ALL.md") && p.exists("Backend/INTEGRATION.md") && p.exists("INTEGRATION-DOCS-PROJETO.md") && p.exists("INTEGRATION-DOCS-SPRINTS.md") && p.exists("INTEGRATION-DOCS-TASKS.md"));
  assert.ok(p.exists(".github/workflows/ci.yml"));
});

test("Supabase: adapters no back e no front, dependência e envs", () => {
  const p = gen({ ...ALL, database: "supabase" });
  assert.ok(p.exists("Backend/core/supabase/supabase.client.ts"));
  assert.ok(!p.exists("Frontend/src/App.css"), "App.tsx não desenha nada: não tem .css");
  assert.ok(p.exists("Frontend/src/core/supabase/supabase.client.ts"));
  assert.ok(JSON.parse(p.read("Backend/package.json")).dependencies["@supabase/supabase-js"]);
  assert.ok(!JSON.parse(p.read("Backend/package.json")).dependencies.pg);
  assert.match(p.read("Frontend/.env.example"), /VITE_SUPABASE_URL=/);
  assert.match(p.read("Frontend/src/vite-env.d.ts"), /readonly VITE_SUPABASE_URL\?: string;/);
  assert.match(p.read("Frontend/Dockerfile"), /ARG VITE_SUPABASE_URL/);
  assert.doesNotMatch(p.read("docker-compose.yml"), /postgres/);
});

test("Nenhum: só frontend não gera pastas, envs nem scripts de back e banco", () => {
  const p = gen({ frontend: "react-vite-tailwind-ts", tests: true, ci: true, docker: true });
  assert.ok(!p.exists("Backend") && !p.exists("Database") && !p.exists("docs"));
  const scripts = JSON.parse(p.read("package.json")).scripts;
  assert.ok(!Object.keys(scripts).some((k) => /backend|db:|docs:/.test(k)));
  assert.equal(scripts.dev, "npm run dev:frontend");
  assert.doesNotMatch(p.read("docker-compose.yml"), /backend/);
  assert.doesNotMatch(p.read("Frontend/.env.example"), /SUPABASE/);
  assert.doesNotMatch(p.read("AGENTS.md"), /Arquitetura do Backend|Arquitetura do Banco/);
});

test("testes = não: nenhum arquivo, script ou dependência de teste", () => {
  const p = gen({ ...ALL, database: "postgres-docker", tests: false });
  assert.ok(!p.list.some((f) => /\.test\.tsx?$|vitest\.config/.test(f)));
  for (const pkg of ["package.json", "Backend/package.json", "Frontend/package.json"]) {
    const json = JSON.parse(p.read(pkg));
    assert.ok(!json.scripts.test && !json.devDependencies?.vitest, pkg);
  }
  assert.doesNotMatch(p.read("Frontend/vite.config.ts"), /vitest|happy-dom/);
  assert.doesNotMatch(p.read("AGENTS.md"), /Testes automatizados — siga assim|Testes do Backend/);
  assert.doesNotMatch(p.read(".github/workflows/ci.yml"), /npm test|smoke/);
});

test("CI = não e Docker = não: sem workflow e sem nada de Docker", () => {
  const p = gen({ ...ALL, database: "postgres-docker", ci: false, docker: false });
  assert.ok(!p.exists(".github/workflows"));
  assert.ok(p.exists(".github/pull_request_template.md"));
  assert.ok(!p.list.some((f) => /Dockerfile|\.dockerignore|docker-compose|nginx\.conf/.test(f)), "sobrou arquivo de Docker");
  assert.ok(!p.exists("Database/package.json"));
  assert.ok(!Object.keys(JSON.parse(p.read("package.json")).scripts).some((k) => /docker|db:/.test(k)));
  assert.doesNotMatch(p.read("AGENTS.md"), /Docker — siga assim|CI\/CD \(GitHub Actions\) —/);
  assert.match(p.read("Database/README.md"), /sem Docker/);
});

test("recusa pasta existente com conteúdo e não escreve nada", () => {
  const dest = tmp();
  fs.mkdirSync(path.join(dest, "Frontend"));
  assert.throws(() => generate({ name: "X", dest, ...ALL }), /não está vazia/);
  assert.deepEqual(fs.readdirSync(dest), ["Frontend"]);
});

test("docs: as três peças com GitHub Projects", () => {
  const p = gen({ docs: ["docs-projeto", "docs-sprints", "docs-tasks"], choices: { board: "github" } });
  for (const f of ["mkdocs.yml", "docs/DocsProjeto/README.md", "docs/DocsSprints/visao_geral.md", "docs/DocsTasks/README.md",
    "docs/DocsTasks/github-projects.md", ".github/ISSUE_TEMPLATE/feature-card.md"]) assert.ok(p.exists(f), f);
  assert.ok(!p.exists("docs/DocsTasks/jira.md"));
  assert.ok(p.read("mkdocs.yml").includes("DocsTasks/github-projects.md"));
  assert.ok(p.read("AGENTS.md").includes("| Docs | Projeto, Sprints, Tasks (GitHub Projects) |"));
  assert.ok(p.read("docs/DocsSprints/visao_geral.md").includes("DocsTasks/exemplo-cards.md"));
  // todo link de mkdocs.yml aponta para um arquivo que existe
  for (const m of p.read("mkdocs.yml").matchAll(/: (\S+\.md)$/gm)) assert.ok(p.exists("docs/" + m[1]), m[1]);
});

test("docs: só tasks com Jira, sem site, sem templates de issue", () => {
  const p = gen({ docs: ["docs-tasks"], choices: { board: "jira" } });
  assert.ok(p.exists("docs/DocsTasks/jira.md") && p.exists("INTEGRATION-DOCS-TASKS.md"));
  assert.ok(!p.exists("docs/DocsTasks/github-projects.md") && !p.exists(".github/ISSUE_TEMPLATE") && !p.exists("mkdocs.yml"));
  const agents = p.read("AGENTS.md");
  assert.match(agents, /### Jira/);
  assert.doesNotMatch(agents, /### GitHub Projects|Sprints — siga assim|Docs do projeto/);
  assert.doesNotMatch(p.read("docs/DocsTasks/README.md"), /sprint-N|github-projects/);
  assert.ok(!Object.keys(JSON.parse(p.read("package.json")).scripts).some((k) => k.startsWith("docs:")));
});

test("docs: só sprints não linka tasks nem board", () => {
  const p = gen({ docs: ["docs-sprints"] });
  const hub = p.read("docs/DocsSprints/visao_geral.md");
  assert.doesNotMatch(hub, /DocsTasks|DocsProjeto|GitHub|Jira/);
  assert.doesNotMatch(p.read("docs/DocsSprints/sprints/sprint-exemplo.md"), /DocsTasks/);
  assert.ok(p.read("AGENTS.md").includes("| Docs | Sprints |"));
});

test("docs: board inválido é recusado", () => {
  assert.throws(() => gen({ docs: ["docs-tasks"], choices: { board: "trello" } }), /board: "trello" não existe/);
});

test("frontend sem Tailwind: um .css ao lado de cada .tsx que desenha, sem dependência do Tailwind", () => {
  const p = gen({ frontend: "react-vite-ts-css", backend: "node-express-ts-mvc", database: "supabase", tests: true, ci: true, docker: true });
  const pkg = p.read("Frontend/package.json");
  assert.ok(!pkg.includes("tailwind") && !p.read("Frontend/vite.config.ts").includes("tailwind"));
  assert.ok(!p.exists("Frontend/components.json") && !p.exists("Frontend/src/styles"));
  for (const tsx of p.list.filter((f) => f.startsWith("Frontend/src/") && f.endsWith(".tsx") && !["Frontend/src/App.tsx", "Frontend/src/routes/index.tsx"].includes(f))) {
    const css = tsx.replace(/.tsx$/, ".css");
    assert.ok(p.exists(css), "falta " + css);
    const name = css.split("/").pop();
    assert.ok(p.read(tsx).includes("./" + name), tsx + " não importa ./" + name);
  }
  assert.ok(p.exists("Frontend/src/core/supabase/supabase.client.ts"));
  assert.ok(p.read("AGENTS.md").includes("um `.css` por `.tsx`"));
});

test("Neon: client com getPool no backend, pg instalado, sem container de banco", () => {
  const p = gen({ ...ALL, database: "neon" });
  assert.ok(p.exists("Backend/core/database/neon.client.ts"));
  assert.ok(JSON.parse(p.read("Backend/package.json")).dependencies.pg);
  assert.ok(p.read("Backend/.env.example").includes("-pooler"));
  assert.ok(p.exists("Database/database.sql") && p.exists("Database/.env.example") && !p.exists("Database/Dockerfile"));
  assert.ok(!p.read("docker-compose.yml").includes("postgres"));
  assert.ok(p.read("AGENTS.md").includes("Arquitetura do Banco (Neon)"));
});

test("toda peça declara Pré-requisitos e o INTEGRATION-ALL começa por eles", () => {
  for (const p of listPieces()) {
    assert.match(fs.readFileSync(path.join(p.dir, "INTEGRATION.md"), "utf8"), /^## Pré-requisitos/m, `${p.id} sem Pré-requisitos`);
  }
  const p = gen({ ...ALL, database: "postgres-docker" });
  const all = p.read("INTEGRATION-ALL.md");
  assert.ok(all.indexOf("0. [ ] **Pré-requisitos") < all.indexOf("1. [ ] **Dependências"));
  assert.ok(all.includes("docker compose version") && all.includes("Faça a integração"));
  assert.ok(!p.read("Database/INTEGRATION.md").includes("PostgreSQL 16 (servidor"), "com Docker não pede Postgres local");
  assert.ok(p.read("AGENTS.md").includes("Faça a integração"));
  // sem pendência: limpeza automática e portas conferidas no fim
  assert.ok(all.includes("**sem pedir aprovação**") && all.includes("Get-NetTCPConnection"));
  for (const f of p.list.filter((f) => /INTEGRATION/.test(f))) {
    assert.ok(!/registre (a|isso como) pendência/.test(p.read(f)), `${f} ainda manda deixar pendência`);
  }
});
