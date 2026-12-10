// Relatório do setup: cada linha é impressa na hora e entra na tabela final.
export const ICON = { ok: "✔", fail: "✖", todo: "⚠", skip: "–" };

export function createReport() {
  const rows = [];
  return {
    rows,
    /** status: ok (passou) | fail (quebrou) | todo (falta algo do usuário) | skip (não se aplica / opcional). */
    add(step, item, status, detail = "", { silent = false } = {}) {
      rows.push({ step, item, status, detail });
      if (!silent) console.log(`  ${ICON[status]} ${item}${detail ? ` — ${detail}` : ""}`);
    },
    has: (status) => rows.some((r) => r.status === status),
    print() {
      const w = Math.max(...rows.map((r) => r.step.length), 5);
      console.log("\n=== Resumo ===");
      for (const r of rows) console.log(`${ICON[r.status]} ${r.step.padEnd(w)}  ${r.item}${r.detail ? ` — ${r.detail}` : ""}`);
    },
  };
}
