// Cola do Supabase com as outras peças, rodada pelo npm run new.
export default {
  database: "supabase",
  required: ["backend"],
  cases: {
    "backend-node": (ctx) => {
      ctx.copyAdapter("backend-node");
      ctx.addDependencies("Backend", { dependencies: { "@supabase/supabase-js": "^2.39.0" } });
    },
    "frontend-react": (ctx) => ctx.copyAdapter("frontend-react"),
  },
};
