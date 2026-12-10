#!/usr/bin/env node
/**
 * npm run setup — deixa o projeto rodando: programas, .env, bibliotecas, chaves, migrations, testes padrão,
 * Docker, limpeza e (se você quiser) os servidores locais. Pode rodar quantas vezes quiser.
 *
 * - Dentro do projeto: lê scripts/setup/project.json e chama o script de cada stack em scripts/setup/templates/.
 * - No catálogo: pergunta a pasta do projeto (ou --dir) e oferece copiar estes scripts para lá (sobrescrevendo).
 *
 * Flags: --dir <pasta>  --copy yes|no  --yes  --check  --no-install  --no-docker  --no-serve
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { copySetup } from "./lib/copy.js";
import { ensureEnvFiles, envValue, secretStatus } from "./lib/env.js";
import { createPrompt, unquote } from "./lib/prompt.js";
import { createReport } from "./lib/report.js";
import { checkRequire } from "./lib/requires.js";
import { portOpen, run, runLive, start, stop, stopAll, waitHttp, waitPortFree } from "./lib/run.js";
import { applySqlFiles, expandFiles, hostOf, loadPg, withClient } from "./lib/sql.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const importDefault = async (file) => (await import(pathToFileURL(file).href)).default ?? {};

export function parseArgs(argv) {
  const args = { passthrough: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dir") args.dir = argv[++i];
    else if (a.startsWith("--dir=")) args.dir = a.slice(6);
    else if (a === "--copy") args.copy = !/^(n|no|nao|não|false|0)$/i.test(argv[++i] ?? "");
    else if (a.startsWith("--copy=")) args.copy = !/^(n|no|nao|não|false|0)$/i.test(a.slice(7));
    else {
      const key = { "--yes": "yes", "-y": "yes", "--check": "check", "--no-install": "noInstall", "--no-docker": "noDocker", "--no-serve": "noServe" }[a];
      if (!key) throw new Error(`Argumento desconhecido: ${a}`);
      args[key] = true;
      args.passthrough.push(a);
    }
  }
  return args;
}

/** Projeto alvo. No catálogo, pergunta a pasta e pode delegar para a cópia do setup que fica no projeto. */
async function resolveTarget(args, prompt) {
  const own = path.join(HERE, "project.json");
  if (fs.existsSync(own)) {
    return { root: path.resolve(HERE, "..", ".."), setupDir: HERE, templatesDir: path.join(HERE, "templates"), linksFile: path.join(HERE, "links.js"), project: readJson(own) };
  }

  const catalog = path.resolve(HERE, "..", "..");
  console.log("Este é o catálogo de templates: o setup precisa da pasta de um projeto gerado pelo npm run new.");
  let dir = args.dir;
  for (;;) {
    if (!dir) {
      if (!prompt.interactive) throw new Error("Passe a pasta do projeto: npm run setup -- --dir \"<caminho completo>\".");
      dir = await prompt.ask("Caminho completo da pasta do projeto: ");
    }
    dir = path.resolve(unquote(dir));
    const pj = path.join(dir, "scripts", "setup", "project.json");
    if (fs.existsSync(pj)) break;
    const msg = fs.existsSync(dir) ? `Não achei scripts/setup/project.json em ${dir} (precisa ser um projeto gerado pelo npm run new).` : `A pasta não existe: ${dir}.`;
    if (args.dir || !prompt.interactive) throw new Error(msg);
    console.log(`   ✖ ${msg}`);
    dir = "";
  }
  console.log(`   ✔ Projeto encontrado: ${dir}`);
  const project = readJson(path.join(dir, "scripts", "setup", "project.json"));

  if (await prompt.yesNo("Copiar os scripts de setup do catálogo para o projeto (sobrescreve os que estão lá)?", { force: args.copy })) {
    copySetup({ catalog, root: dir, project });
    console.log("   ✔ Scripts de setup copiados para o projeto. Rodando o setup do projeto...\n");
    prompt.close();
    const res = spawnSync(process.execPath, [path.join(dir, "scripts", "setup", "setup.js"), ...args.passthrough], { stdio: "inherit", cwd: dir });
    process.exitCode = res.status ?? 1;
    return null;
  }
  return { root: dir, setupDir: HERE, templatesDir: path.join(catalog, "scripts", "templates"), linksFile: path.join(catalog, "scripts", "links.js"), project };
}

async function runSetup(target, args, prompt) {
  const { root, project } = target;
  const flags = project.flags ?? {};
  const on = (cond) => !cond || (cond.startsWith("!") ? !flags[cond.slice(1)] : Boolean(flags[cond]));
  const { LINKS } = await import(pathToFileURL(target.linksFile).href);
  const linkOf = (key) => LINKS[key] ?? key ?? "";
  const report = createReport();
  const title = (t) => console.log(`\n── ${t}`);

  const stacks = [];
  for (const p of project.pieces) {
    const file = path.join(target.templatesDir, p.layer, `${p.id}.script.js`);
    if (!fs.existsSync(file)) throw new Error(`Falta o script da stack ${p.id}: ${file}`);
    stacks.push({ ...p, s: await importDefault(file) });
  }
  console.log(`\n=== Setup: ${project.name} ===\nPasta: ${root}`);

  // 1. Programas
  title("1. Programas");
  const reqs = [
    { name: "Git", check: "git --version", link: "git", required: true },
    { name: "Docker ligado", check: "docker info --format \"{{.ServerVersion}}\"", link: "docker", required: true, if: "docker", hint: "instalado mas desligado? abra o Docker Desktop" },
    ...stacks.flatMap((x) => x.s.requires ?? []),
  ].filter((r, i, all) => on(r.if) && all.findIndex((o) => o.name === r.name) === i);
  const available = new Set();
  for (const r of reqs) {
    for (;;) {
      const res = checkRequire(r);
      if (res.ok) { available.add(r.name); report.add("Programas", r.name, "ok", res.version); break; }
      if (!r.required) { report.add("Programas", r.name, "skip", `opcional${r.alternative ? `: ${r.alternative}` : ""} → ${linkOf(r.link)}`); break; }
      console.log(`  ✖ ${r.name}${r.hint ? ` (${r.hint})` : ""} → ${linkOf(r.link)}`);
      if ((await prompt.pressEnter("    Instale e aperte Enter para conferir de novo (ou digite p para deixar para depois): ")) === "again") continue;
      report.add("Programas", r.name, "fail", `instale: ${linkOf(r.link)}`, { silent: true });
      break;
    }
  }
  const programsOk = !report.rows.some((r) => r.step === "Programas" && r.status === "fail" && r.item !== "Docker ligado");

  // 2. Arquivos .env
  title("2. Arquivos .env");
  const created = ensureEnvFiles(root);
  report.add("Ambiente", ".env", "ok", created.length ? `criados com valores de exemplo: ${created.join(", ")}` : "já existiam (não foram alterados)");

  // 3. Bibliotecas
  title("3. Bibliotecas");
  const rootPkgFile = path.join(root, "package.json");
  const rootPkg = fs.existsSync(rootPkgFile) ? readJson(rootPkgFile) : {};
  const items = [];
  if ((rootPkg.dependencies || rootPkg.devDependencies)) items.push({ label: "Raiz do projeto", install: { cmd: "npm install --no-audit --no-fund", done: "node_modules" } });
  for (const x of stacks) if (x.s.install && on(x.s.install.if)) items.push({ label: x.label, install: x.s.install });
  const pendingInstall = [];
  for (const it of items) {
    if (it.install.done && fs.existsSync(path.join(root, it.install.done))) report.add("Bibliotecas", it.label, "ok", "já instaladas");
    else pendingInstall.push(it);
  }
  if (pendingInstall.length) {
    const cmds = pendingInstall.map((i) => i.install.cmd).join(" | ");
    let doInstall = false;
    if (args.check || args.noInstall) doInstall = false;
    else if (!programsOk) console.log("  Instale os programas que faltam antes das bibliotecas.");
    else doInstall = await prompt.yesNo(`  Instalar as dependências agora? (${cmds})`);
    for (const it of pendingInstall) {
      if (!doInstall) { report.add("Bibliotecas", it.label, "todo", `não instaladas: ${it.install.cmd}`); continue; }
      console.log(`\n  > ${it.install.cmd}`);
      const ok = runLive(it.install.cmd, { cwd: root });
      report.add("Bibliotecas", it.label, ok ? "ok" : "fail", ok ? "instaladas" : `falhou: ${it.install.cmd}`);
    }
  } else if (!items.length) report.add("Bibliotecas", "Nada para instalar", "skip");
  const installed = (x) => !x.s.install || !on(x.s.install.if) || !x.s.install.done || fs.existsSync(path.join(root, x.s.install.done));

  // 4. Chaves
  const secrets = stacks.flatMap((x) => (x.s.secrets ?? []).filter((k) => on(k.if)));
  if (secrets.length) {
    title("4. Chaves");
    for (;;) {
      const missing = secrets.map((k) => ({ ...k, status: secretStatus(root, k) })).filter((k) => k.status !== "ok");
      if (!missing.length) { report.add("Chaves", "Chaves dos .env", "ok", "preenchidas"); break; }
      const byFile = {};
      for (const k of missing) (byFile[k.file] ??= []).push(k);
      for (const [file, list] of Object.entries(byFile)) {
        console.log(`  ⚠ Faltam chaves em ${file}: ${list.map((k) => k.key + (k.status === "invalid" ? " (formato inválido)" : "")).join(", ")}`);
      }
      if ((await prompt.pressEnter("    Coloque as chaves, salve o arquivo e aperte Enter (ou digite p para deixar para depois): ")) === "again") continue;
      for (const [file, list] of Object.entries(byFile)) report.add("Chaves", file, "todo", `coloque ${list.map((k) => k.key).join(", ")} e rode npm run setup de novo`, { silent: true });
      break;
    }
  }

  // 5. Migrations e conexão (bancos)
  const dbs = stacks.filter((x) => x.s.migration || x.s.connect);
  let pg = null;
  const getPg = () => (pg ??= loadPg(root, target.setupDir));
  const ctx = {
    root, flags,
    env: (file, key) => envValue(root, file, key),
    query: (url, sql) => withClient(getPg(), url, (c) => c.query(sql)),
    async countExemplo(url) {
      try {
        const { rows } = await ctx.query(url, "SELECT count(*)::int AS n FROM public.exemplo");
        return { status: "ok", detail: `conectou em ${hostOf(url)}: ${rows[0].n} linha(s) em public.exemplo` };
      } catch (err) {
        if (err.code === "42P01") return { status: "todo", detail: `conectou em ${hostOf(url)}, mas a tabela exemplo não existe: rode a migration` };
        return { status: "fail", detail: `não conectou em ${hostOf(url)}: ${err.message}` };
      }
    },
  };
  if (dbs.length) {
    title("5. Banco de dados");
    for (const x of dbs) {
      const m = x.s.migration;
      if (m && m.docker && flags.docker) {
        report.add("Migrations", x.label, "skip", "o container do banco aplica o database.sql e o seed na primeira subida");
      } else if (m) {
        const url = m.auto && ctx.env(m.auto.file, m.auto.key);
        if (!url) {
          console.log(`  Migration manual (padrão): rode ${m.files.join(" e depois ")} no ${m.where}.`);
          console.log(`  Para o setup aplicar sozinho: preencha ${m.auto.key} em ${m.auto.file} e rode npm run setup de novo.`);
          report.add("Migrations", x.label, "skip", "manual", { silent: true });
        } else if (args.check) {
          report.add("Migrations", x.label, "skip", "não aplicadas no modo --check");
        } else {
          try {
            await applySqlFiles(getPg(), url, expandFiles(root, m.files));
            report.add("Migrations", x.label, "ok", `aplicadas em ${hostOf(url)}`);
          } catch (err) {
            report.add("Migrations", x.label, "fail", `${hostOf(url)}: ${err.message}`);
          }
        }
      }
      if (x.s.connect) {
        try {
          const r = await x.s.connect(ctx);
          report.add("Conexão", x.label, r.status, r.detail);
        } catch (err) {
          report.add("Conexão", x.label, "fail", err.message);
        }
      }
    }
  }

  // 6. Testes padrão
  title("6. Testes padrão");
  const servePorts = [];
  for (const x of stacks) {
    const steps = (x.s.verify ?? []).filter((v) => on(v.if) && (!v.needs || available.has(v.needs)));
    const serve = x.s.serve && on(x.s.serve.if) && (!x.s.serve.needs || available.has(x.s.serve.needs)) ? x.s.serve : null;
    if (serve) servePorts.push(serve.port);
    if (!steps.length && !serve?.health) continue;
    if (!installed(x)) { report.add("Testes", x.label, "todo", "instale as bibliotecas antes"); continue; }
    let failed = false;
    for (const v of steps) {
      console.log(`  > ${v.cmd}`);
      const r = run(v.cmd, { cwd: root });
      if (r.ok) continue;
      console.log(r.output.trim().split("\n").slice(-25).map((l) => `    ${l}`).join("\n"));
      report.add("Testes", `${x.label}: ${v.name}`, "fail", v.cmd);
      failed = true;
      break;
    }
    if (!failed && steps.length) report.add("Testes", x.label, "ok", steps.map((v) => v.name).join(", "));
    if (!failed && serve?.health) {
      if (await portOpen(serve.port)) { report.add("Testes", `${x.label}: servidor`, "todo", `a porta ${serve.port} já está em uso: feche o que está nela e rode de novo`); continue; }
      console.log(`  > ${serve.cmd} (conferindo ${serve.health})`);
      const child = start(serve.cmd, { cwd: root });
      const up = await waitHttp(serve.health, 90_000, serve.expect);
      stop(child);
      report.add("Testes", `${x.label}: servidor`, up ? "ok" : "fail", up ? `${serve.health} respondeu (servidor derrubado)` : `${serve.health} não respondeu em 90 s`);
    }
  }

  // 7. Docker
  if (flags.docker) {
    title("7. Docker");
    if (!available.has("Docker ligado")) report.add("Docker", "Containers", "todo", "ligue o Docker e rode npm run setup de novo");
    else {
      const cfg = run("docker compose config --quiet", { cwd: root });
      report.add("Docker", "docker compose config", cfg.ok ? "ok" : "fail", cfg.ok ? "" : cfg.output.trim().split("\n").slice(-3).join(" "));
      if (cfg.ok && !args.noDocker && !args.check && (await prompt.yesNo("  Testar os containers agora (sobe, confere e derruba; pode levar alguns minutos)?"))) {
        const up = runLive("docker compose up --build -d --wait", { cwd: root });
        if (up) console.log(run("docker compose ps", { cwd: root }).output);
        runLive("docker compose down", { cwd: root });
        report.add("Docker", "Containers", up ? "ok" : "fail", up ? "subiram saudáveis e foram derrubados" : "não ficaram saudáveis: veja docker compose logs");
      } else if (cfg.ok) report.add("Docker", "Containers", "skip", "não testados agora (docker compose up --build quando quiser)");
    }
  }

  // 8. Limpeza
  title("8. Limpeza");
  stopAll();
  const removed = [];
  for (const x of stacks) for (const c of x.s.clean ?? []) {
    const p = path.join(root, c);
    if (fs.existsSync(p)) { fs.rmSync(p, { recursive: true, force: true }); removed.push(c); }
  }
  const busy = [];
  for (const port of servePorts) if (!(await waitPortFree(port))) busy.push(port);
  report.add("Limpeza", "Arquivos de build", "ok", removed.length ? `apagados: ${removed.join(", ")}` : "nada para apagar");
  report.add("Limpeza", "Portas", busy.length ? "todo" : "ok", busy.length ? `ainda em uso (não foram abertas pelo setup): ${busy.join(", ")}` : "nenhum servidor ficou rodando");

  // 9. Relatório
  report.print();
  const fails = report.has("fail");
  if (fails || report.has("todo")) {
    console.log(`\n${fails ? "✖ Há erros" : "⚠ Faltam coisas do seu lado"} (acima). Resolva e rode de novo: npm run setup`);
  } else {
    console.log("\n✔ Projeto configurado. Peça para o seu agente (Claude, Antigravity...):\n");
    console.log("  ╔══════════════════════════════╗");
    console.log("  ║   Faça a verificação final   ║");
    console.log("  ╚══════════════════════════════╝");
  }
  if (fails) process.exitCode = 1;

  // 10. Servidores locais
  const servers = stacks.map((x) => x.s.serve).filter((s) => s && on(s.if) && (!s.needs || available.has(s.needs)));
  if (servers.length && !fails && !args.check && !args.noServe && prompt.interactive && stacks.every(installed)) {
    if (await prompt.yesNo(`\nRodar os servidores locais agora (${servers.map((s) => s.name).join(", ")})?`)) {
      prompt.close(); // libera o Ctrl+C para o processo
      for (const s of servers) {
        start(s.cmd, { cwd: root, onData: (t) => process.stdout.write(t.replace(/^(?=.)/gm, `[${s.name}] `)) });
        if (s.url) console.log(`  ${s.name}: ${s.url}`);
      }
      console.log("\nCtrl+C derruba todos.\n");
      await new Promise(() => {}); // fica até o Ctrl+C (o handler de SIGINT derruba tudo)
    }
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const prompt = createPrompt({ interactive: Boolean(process.stdin.isTTY) && !args.yes && !args.check, yes: Boolean(args.yes) });
  try {
    const target = await resolveTarget(args, prompt);
    if (target) await runSetup(target, args, prompt);
  } finally {
    prompt.close();
    stopAll();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(`\nErro: ${err.message}`);
    stopAll();
    process.exitCode = 1;
  });
}
