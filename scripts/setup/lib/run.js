// Rodar comandos: esperando, mostrando a saída ou em segundo plano. Todo processo em segundo plano é derrubado na saída.
import { spawn, spawnSync } from "node:child_process";
import net from "node:net";

const IS_WIN = process.platform === "win32";
const running = new Set();

/** Roda e espera, com a saída capturada. */
export function run(cmd, { cwd, timeout = 15 * 60_000 } = {}) {
  const res = spawnSync(cmd, { cwd, shell: true, encoding: "utf8", timeout, maxBuffer: 64 * 1024 * 1024 });
  return { ok: res.status === 0, code: res.status, output: `${res.stdout ?? ""}${res.stderr ?? ""}`, timedOut: res.error?.code === "ETIMEDOUT" };
}

/** Roda mostrando a saída na tela (instalações, Docker). */
export function runLive(cmd, { cwd } = {}) {
  return spawnSync(cmd, { cwd, shell: true, stdio: "inherit" }).status === 0;
}

/** Sobe em segundo plano. A saída vai para onData (ou é descartada). */
export function start(cmd, { cwd, onData } = {}) {
  const child = spawn(cmd, {
    cwd, shell: true, detached: !IS_WIN, stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, BROWSER: "none" },
  });
  running.add(child);
  child.on("exit", () => running.delete(child));
  for (const s of [child.stdout, child.stderr]) s.on("data", (b) => onData?.(b.toString()));
  return child;
}

/** Derruba o processo e os filhos dele (npm → node → vite/tsx). */
export function stop(child) {
  running.delete(child);
  if (!child.pid || child.exitCode !== null) return;
  if (IS_WIN) {
    spawnSync(`taskkill /PID ${child.pid} /T /F`, { shell: true, stdio: "ignore" });
    return;
  }
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch (err) {
    if (err.code !== "ESRCH") throw err; // ESRCH: já tinha saído
  }
}

export function stopAll() {
  for (const child of [...running]) stop(child);
}

process.on("exit", stopAll);
process.on("SIGINT", () => {
  stopAll();
  process.exit(130);
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Espera a URL responder 2xx (e conter `expect`, se dado). */
export async function waitHttp(url, timeoutMs = 90_000, expect) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (res.ok && (!expect || (await res.text()).includes(expect))) return true;
    } catch (err) {
      if (err.name !== "TimeoutError" && err.name !== "TypeError") throw err; // TypeError: ainda não está ouvindo
    }
    await sleep(1000);
  }
  return false;
}

/** Alguém está ouvindo na porta (IPv4 ou IPv6 local)? */
export async function portOpen(port) {
  const tryHost = (host) => new Promise((resolve) => {
    const s = net.connect({ port, host });
    s.setTimeout(500);
    s.once("connect", () => { s.destroy(); resolve(true); });
    s.once("timeout", () => { s.destroy(); resolve(false); });
    s.once("error", () => resolve(false));
  });
  return (await tryHost("127.0.0.1")) || (await tryHost("::1"));
}

/** A porta ficou livre em até timeoutMs? O Docker Desktop (wslrelay) segura a porta por um instante depois do compose down. */
export async function waitPortFree(port, timeoutMs = 10_000) {
  const end = Date.now() + timeoutMs;
  while (await portOpen(port)) {
    if (Date.now() > end) return false;
    await sleep(250);
  }
  return true;
}
