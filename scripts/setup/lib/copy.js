// Copia o setup do catálogo para um projeto (npm run new e "npm run setup" no catálogo). Sobrescreve o que já existe.
import fs from "node:fs";
import path from "node:path";

/** Script da stack no catálogo: scripts/templates/<camada>/<id>.script.js */
export const stackScriptPath = (catalog, layer, id) => path.join(catalog, "scripts", "templates", layer, `${id}.script.js`);

/**
 * project: { name, slug, pieces: [{ id, layer, type, target, label }], flags } → vira scripts/setup/project.json.
 * lib/ e templates/ são recriados do zero (nada antigo fica para trás); setup.js e links.js são sobrescritos.
 */
export function copySetup({ catalog, root, project }) {
  const src = path.join(catalog, "scripts", "setup");
  const dest = path.join(root, "scripts", "setup");
  for (const p of project.pieces) {
    if (!fs.existsSync(stackScriptPath(catalog, p.layer, p.id))) throw new Error(`Falta o script da stack: scripts/templates/${p.layer}/${p.id}.script.js`);
  }
  fs.rmSync(path.join(dest, "lib"), { recursive: true, force: true });
  fs.rmSync(path.join(dest, "templates"), { recursive: true, force: true });
  fs.mkdirSync(path.join(dest, "lib"), { recursive: true });

  fs.copyFileSync(path.join(src, "setup.js"), path.join(dest, "setup.js"));
  for (const f of fs.readdirSync(path.join(src, "lib"))) {
    if (f.endsWith(".js") && !f.endsWith(".test.js")) fs.copyFileSync(path.join(src, "lib", f), path.join(dest, "lib", f));
  }
  fs.copyFileSync(path.join(catalog, "scripts", "links.js"), path.join(dest, "links.js"));
  for (const p of project.pieces) {
    const out = path.join(dest, "templates", p.layer, `${p.id}.script.js`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.copyFileSync(stackScriptPath(catalog, p.layer, p.id), out);
  }
  fs.writeFileSync(path.join(dest, "project.json"), JSON.stringify(project, null, 2) + "\n");
  fs.writeFileSync(path.join(dest, "package.json"), JSON.stringify({ name: "setup", private: true, type: "module" }, null, 2) + "\n");
}
