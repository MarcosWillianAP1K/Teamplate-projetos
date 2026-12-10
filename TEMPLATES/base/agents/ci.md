# CI/CD (GitHub Actions) — siga assim

- **Arquivo:** `.github/workflows/ci.yml`. Roda em todo push e pull request para `main` e `develop`.
- **Jobs:**
<!-- @inject CI_JOBS_LIST -->
- **Regra:** não faça merge com o CI vermelho. Se um job falhar, corrija a causa; não desligue o job nem o passo.
- **Mudou a estrutura?** Camada, script ou pasta nova → atualize o `ci.yml` no mesmo PR.
- **Segredos no CI:** use `secrets.*` do GitHub. Nunca escreva chave no arquivo.
