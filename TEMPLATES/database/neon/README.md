# __PROJECT_NAME__ — Banco de dados (Neon)

PostgreSQL serverless no [Neon](https://console.neon.tech). Não há banco local: o schema fica aqui e roda no Neon.

## Arquivos

- `database.sql`: schema completo (rode numa branch nova do Neon para criar tudo do zero).
- `migrations/`: mudanças numeradas (`001_*.sql`, `002_*.sql`...).
- `seeds/`: dados de exemplo.
- `.env.example`: modelo do `DATABASE_URL_UNPOOLED`, a URL direta usada para rodar SQL.

## Como aplicar o SQL

- **Pelo painel:** SQL Editor → cole o arquivo → Run.
- **Pelo terminal:** `psql "$DATABASE_URL_UNPOOLED" -v ON_ERROR_STOP=1 -f database.sql`

## Conexão do backend

O backend usa a URL **pooled** (host com `-pooler`) em `Backend/.env` → `DATABASE_URL`, pelo `getPool()` de `Backend/core/database/neon.client.ts`.
