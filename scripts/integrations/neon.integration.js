// Cola do Neon com as outras peças, rodada pelo npm run new.
export default {
  database: "neon",
  required: ["backend"],
  cases: {
    "backend-node": (ctx) => {
      ctx.copyAdapter("backend-node");
      ctx.addDependencies("Backend", { dependencies: { pg: "^8.11.3" }, devDependencies: { "@types/pg": "^8.11.0" } });
    },
  },
};
