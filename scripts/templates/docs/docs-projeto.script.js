// Setup dos docs do projeto: script de docstrings e, se o MkDocs estiver instalado, o build do site.
export default {
  requires: [
    { name: "Node.js 22+", check: "node -v", min: 22, link: "node", required: true },
    { name: "MkDocs Material", check: "python -m mkdocs --version", link: "mkdocs", required: false, alternative: "sem o site de docs; os .md continuam valendo (instale com: python -m pip install mkdocs-material)" },
  ],
  verify: [
    { name: "Docstrings", cmd: "node scripts/generate-docstrings-doc.js" },
    { name: "Site MkDocs", cmd: "python -m mkdocs build", needs: "MkDocs Material" },
  ],
  serve: { name: "docs", cmd: "python -m mkdocs serve", port: 8000, url: "http://127.0.0.1:8000", needs: "MkDocs Material" },
  clean: ["site"],
};
