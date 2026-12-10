// Programas: roda o comando de versão e confere a versão mínima.
import { run } from "./run.js";

/** r: { name, check: "node -v", min?: 22 }. min compara o primeiro número da versão. */
export function checkRequire(r, runner = run) {
  const res = runner(r.check, { timeout: 20_000 });
  const version = res.output.match(/\d+(?:\.\d+)+|\d+/)?.[0] ?? "";
  const ok = res.ok && (!r.min || Number(version.split(".")[0]) >= r.min);
  return { ok, version: res.ok ? version : "" };
}
