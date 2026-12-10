// Setup do frontend React + Vite + TypeScript: programas, bibliotecas, testes padrão e servidor de dev.
export default {
  requires: [{ name: "Node.js 22+", check: "node -v", min: 22, link: "node", required: true }],
  install: { cmd: "npm --prefix Frontend install --no-audit --no-fund", done: "Frontend/node_modules" },
  verify: [
    { name: "Tipos", cmd: "npm --prefix Frontend run typecheck" },
    { name: "Testes", cmd: "npm --prefix Frontend test", if: "tests" },
    { name: "Build", cmd: "npm --prefix Frontend run build" },
  ],
  serve: { name: "frontend", cmd: "npm --prefix Frontend run dev", port: 5173, url: "http://localhost:5173" },
  clean: ["Frontend/dist", "Frontend/coverage"],
};
