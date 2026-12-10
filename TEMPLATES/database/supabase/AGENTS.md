# Arquitetura do Banco (Supabase) — siga assim

> **Stack:** Supabase (PostgreSQL gerenciado na nuvem, com Row Level Security e `auth.users`). Pasta: `Database/`, só com os scripts SQL.

## Pastas

```text
Database/
├── database.sql              # Schema mestre consolidado, com RLS: a fonte da verdade do banco
├── migrations/               # Mudanças sequenciais: 001_*.sql, 002_*.sql, ...
├── seeds/                    # Dados iniciais de teste
└── README.md                 # Como rodar no SQL Editor e de onde tirar as chaves
```

Os scripts são executados no **SQL Editor** do painel do Supabase. Não há banco local.

## Regras de schema

- **Chaves em UUID:** `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`.
- **Timestamps em toda tabela:** `created_at` e `updated_at` em `TIMESTAMPTZ`.
- **Soft delete:** `status_ativo BOOLEAN DEFAULT true`. Inativar = `status_ativo = false`.
- **RLS sempre ligado:** toda tabela nova tem `ENABLE ROW LEVEL SECURITY` e políticas explícitas. Tabela sem política não é acessível, e isso é de propósito.
- **Usuários:** use `auth.users` do Supabase. Não crie tabela própria de senha.
- **SQL idempotente:** `CREATE TABLE IF NOT EXISTS`; políticas com `DROP POLICY IF EXISTS` antes do `CREATE POLICY`.

## Chaves e segurança

- `SUPABASE_SERVICE_ROLE_KEY` ignora o RLS: fica **só** no `Backend/.env`. Nunca no Frontend, nunca em commit.
- O Frontend só pode ter `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (públicas).
- Backend: o client fica em `Backend/core/supabase/supabase.client.ts` e só os `models/` o usam.
- Frontend: a configuração opcional fica em `Frontend/src/core/supabase/supabase.client.ts`, para Realtime, Storage ou OAuth direto. Dados de negócio passam pelo Backend.

## Como mudar o banco

1. Crie `Database/migrations/NNN_<descricao>.sql`, com RLS e políticas.
2. Aplique a mesma mudança no `Database/database.sql`.
3. Rode a migration no SQL Editor do projeto Supabase.
4. Se precisar de dados de teste, acrescente em `Database/seeds/`.
