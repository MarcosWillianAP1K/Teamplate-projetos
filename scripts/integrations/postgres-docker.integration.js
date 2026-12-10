// Cola do PostgreSQL com as outras peças, rodada pelo npm run new.
// Um caso por "<camada>-<linguagem>": o client vem de TEMPLATES/database/postgres-docker/adapters/<caso>/.
export default {
  database: "postgres-docker",
  required: ["backend"], // backend sem caso mapeado vira aviso
  cases: {
    "backend-node": (ctx) => {
      ctx.copyAdapter("backend-node");
      ctx.addDependencies("Backend", { dependencies: { pg: "^8.11.3" }, devDependencies: { "@types/pg": "^8.11.0" } });
    },
  },
};
