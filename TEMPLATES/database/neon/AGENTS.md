# Arquitetura do Banco (Neon) — siga assim

> **Stack:** PostgreSQL serverless no Neon (nuvem). Pasta: `Database/`. Painel: https://console.neon.tech
> Não há banco local nem container: o banco vive no Neon, e cada ambiente usa uma **branch** do Neon.

## Pastas

```text
Database/
├── database.sql              # Schema mestre consolidado: a fonte da verdade do banco
├── migrations/               # Mudanças sequenciais: 001_*.sql, 002_*.sql, ...
├── seeds/                    # Dados iniciais de teste (01_seed_*.sql)
└── .env.example              # DATABASE_URL_UNPOOLED, para rodar SQL pelo psql
```

## Regras de schema

- **Chaves em UUID:** `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`. Proibido `SERIAL` em chave pública.
- **Timestamps em toda tabela:** `created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL` e `updated_at`.
- **Soft delete:** tabelas principais têm `status_ativo BOOLEAN DEFAULT true`. Inativar = `status_ativo = false`.
- **Normalização:** 3ª Forma Normal; nomes em `snake_case` e no singular (`public.exemplo`).
- **SQL idempotente:** `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, para rodar de novo sem quebrar.

## Como mudar o banco

1. Crie `Database/migrations/NNN_<descricao>.sql`, com o próximo número de 3 dígitos.
2. Aplique a mesma mudança no `Database/database.sql`, que precisa continuar criando o banco inteiro do zero.
3. Teste a migration numa **branch de desenvolvimento** do Neon antes da branch principal.
4. Rode a migration com a connection string **direta** (`DATABASE_URL_UNPOOLED`, sem `-pooler`): `psql "$DATABASE_URL_UNPOOLED" -f Database/migrations/NNN_x.sql`, ou cole o SQL no SQL Editor do painel.

## Conexão

- O backend usa `getPool()` de `Backend/core/database/neon.client.ts` (driver `pg`), só dentro dos `models/`.
- `DATABASE_URL` no `Backend/.env` é a connection string **pooled** (host com `-pooler`). Migrations usam a **direta**.
- Sempre com `sslmode=verify-full` (ou `require`). A URL tem a senha: fica só no `.env` do backend, nunca no front, no código ou no git.
- O Neon desliga o banco ocioso: a primeira consulta depois de um tempo parado pode demorar um pouco. O pool já trata a conexão que cai.
- **Ambientes = branches do Neon:** uma branch para desenvolvimento e a principal para produção, cada uma com a sua URL.
<!-- @if tests -->

## Teste do banco

- Não há smoke test local: o banco está na nuvem. Para validar uma migration, rode `database.sql` e os seeds numa branch de teste do Neon e consulte `SELECT count(*) FROM public.exemplo;`.
- Testes automatizados do backend não acessam o Neon: mocke o `getPool()` nos testes de model/service.
<!-- @endif -->
