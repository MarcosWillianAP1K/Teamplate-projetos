# Docker — siga assim

- **Arquivos:** `docker-compose.yml` (produção), `docker-compose.override.yml` (hot-reload em desenvolvimento, lido automaticamente pelo `docker compose`) e o `Dockerfile` de cada pasta.
- **Serviços:**
<!-- @inject DOCKER_SERVICES_LIST -->
- **Subir tudo:** `docker compose up --build` (com hot-reload). **Parar:** `docker compose down`. **Apagar volumes (zera o banco):** `docker compose down -v`.
- **Rede:** todos os serviços ficam na rede `app-network`; entre containers, use o nome do serviço como host (ex.: `postgres`, `backend`).
- **Variáveis:** cada serviço lê o `.env` da própria pasta (`env_file`). Não coloque segredo no `docker-compose.yml`.
- **Serviço novo:** declare no `docker-compose.yml`, com `healthcheck`, e na mesma rede. Se precisar de hot-reload, acrescente-o também no `override`.
