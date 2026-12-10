// Setup dos docs de tasks: só Markdown. O GitHub CLI ajuda a criar o board, mas não é obrigatório.
export default {
  requires: [
    { name: "GitHub CLI (gh)", check: "gh --version", link: "gh", required: false, if: "board-github", alternative: "crie o Project pelo site do GitHub" },
  ],
};
