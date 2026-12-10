// Setup do backend Node + Express + TypeScript: programas, bibliotecas, testes padrão e a API de exemplo respondendo.
export default {
  requires: [{ name: "Node.js 22+", check: "node -v", min: 22, link: "node", required: true }],
  install: { cmd: "npm --prefix Backend install --no-audit --no-fund", done: "Backend/node_modules" },
  verify: [
    { name: "Tipos", cmd: "npm --prefix Backend run typecheck" },
    { name: "Testes", cmd: "npm --prefix Backend test", if: "tests" },
    { name: "Build", cmd: "npm --prefix Backend run build" },
  ],
  serve: {
    name: "backend", cmd: "npm --prefix Backend run dev", port: 3000,
    url: "http://localhost:3000/api/docs", health: "http://127.0.0.1:3000/api/exemplo", expect: "\"data\"",
  },
  clean: ["Backend/dist", "Backend/coverage"],
};
