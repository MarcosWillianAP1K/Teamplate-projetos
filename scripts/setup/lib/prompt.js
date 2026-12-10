// Perguntas no terminal. Sem terminal interativo (CI, --yes, --check), nada é perguntado.
import readline from "node:readline";

/** Tira espaços e aspas das pontas ("C:\pasta" colado do Explorer vira C:\pasta). */
export const unquote = (value) => String(value ?? "").trim().replace(/^["']+|["']+$/g, "").trim();

/**
 * interactive: pode perguntar. yes: resposta de yesNo quando não pode perguntar (--yes).
 * pressEnter devolve "again" (conferir de novo) ou "skip" (deixar para depois).
 */
export function createPrompt({ interactive, yes = false }) {
  const rl = interactive ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null;
  // Iterador em vez de rl.question: não perde linhas que chegam antes da pergunta.
  const lines = rl?.[Symbol.asyncIterator]();
  let ended = !rl;

  async function ask(question) {
    if (ended) return null;
    // Pergunta numa linha e "> " na de baixo, dado ao readline: assim o Backspace não apaga a pergunta.
    console.log(question.trimEnd());
    rl.setPrompt("> ");
    rl.prompt();
    const next = await lines.next();
    if (next.done) { ended = true; return null; }
    return next.value.trim();
  }

  async function yesNo(question, { force } = {}) {
    if (force !== undefined) return force;
    if (ended) return yes;
    for (;;) {
      const a = (await ask(`${question} (s/n): `))?.toLowerCase();
      if (a === undefined || a === null) return yes;
      if (["s", "sim", "y", "yes"].includes(a)) return true;
      if (["n", "nao", "não", "no"].includes(a)) return false;
      console.log("   Responda s ou n.");
    }
  }

  async function pressEnter(question) {
    const a = await ask(question);
    return a === null || a.toLowerCase() === "p" ? "skip" : "again";
  }

  return {
    get interactive() { return !ended; },
    ask, yesNo, pressEnter,
    close() { ended = true; rl?.close(); },
  };
}
