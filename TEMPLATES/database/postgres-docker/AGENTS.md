# Arquitetura do Banco (PostgreSQL) — siga assim

> **Stack:** PostgreSQL 16. Pasta: `Database/`.
<!-- @if docker -->
> Em Docker, com o painel Adminer em `http://localhost:8080`.
<!-- @endif -->

## Pastas

```text
Database/
├── database.sql              # Schema mestre consolidado: a fonte da verdade do banco
├── migrations/               # Mudanças sequenciais: 001_*.sql, 002_*.sql, ...
├── seeds/                    # Dados iniciais de teste (01_seed_*.sql)
<!-- @if docker -->
├── Dockerfile                # Postgres 16 Alpine; aplica database.sql e o seed na 1ª subida
├── docker-compose.yml        # Sobe só o banco + Adminer, a partir desta pasta
├── package.json              # npm run up | down | reset | logs
<!-- @endif -->
└── .env.example              # POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB, POSTGRES_PORT
```

## Regras de schema

- **Chaves em UUID:** `id UUID PRIMARY KEY DEFAULT gen_random_uuid()` (extensão `pgcrypto`). Proibido `SERIAL` em chave pública.
- **Timestamps em toda tabela:** `created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL` e `updated_at`.
- **Soft delete:** tabelas principais têm `status_ativo BOOLEAN DEFAULT true`. Inativar = `status_ativo = false`. Nada de `DELETE` em produção, só em rota explícita de hard delete.
- **Normalização:** 3ª Forma Normal; nomes de tabela e coluna em `snake_case` e no singular (`public.exemplo`).
- **SQL idempotente:** use `CREATE TABLE IF NOT EXISTS` e `CREATE INDEX IF NOT EXISTS`, para rodar o script de novo sem quebrar.

## Como mudar o banco

1. Crie `Database/migrations/NNN_<descricao>.sql`, com o próximo número de 3 dígitos.
2. Aplique a mesma mudança no `Database/database.sql`, que precisa continuar criando o banco inteiro do zero.
3. Se precisar de dados de teste, acrescente em `Database/seeds/`.
4. No backend, o acesso fica só nos `models/`, pelo client em `Backend/core/database/postgres.client.ts`.

## Conexão

- O backend lê `DATABASE_URL` (ou `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) do `Backend/.env`.
<!-- @if docker -->
- Entre containers, o host é `postgres`; na sua máquina, é `localhost`.
<!-- @endif -->
<!-- @if !docker -->
- Sem Docker, o banco é um PostgreSQL 16 instalado na máquina ou numa VPS. Crie o banco `__PROJECT_SNAKE___db` e rode `database.sql` e os seeds com `psql`.
<!-- @endif -->
<!-- @if tests -->

## Teste do banco (smoke test)

- Verifica que `database.sql` e os seeds rodam num Postgres limpo e que `public.exemplo` responde.
<!-- @if docker -->
- Local: `npm run test:database` (sobe o banco em Docker e consulta a tabela).
<!-- @endif -->
- No CI, o job "Banco (smoke test)" faz o mesmo num Postgres de serviço.
- Toda migration nova precisa manter esse teste verde.
<!-- @endif -->
