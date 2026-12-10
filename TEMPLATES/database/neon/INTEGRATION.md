# Integração — Banco Neon (neon)

> Arquivo temporário. Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

## Pré-requisitos (confira antes de editar — passo 0 do `INTEGRATION-ALL.md`)

| O que | Obrigatório? | Como conferir | Se faltar (oficial) |
|---|---|---|---|
| Conta e projeto no Neon | Sim (as URLs vêm de lá) | o usuário confirma que tem o projeto criado | https://console.neon.tech (guia: https://neon.com/docs/get-started/signing-up) |
| Cliente `psql` | Não (o SQL Editor do painel substitui) | `psql --version` | https://www.postgresql.org/download/ |

Obrigatório faltando: **pare antes de editar** e siga o passo 0 do `INTEGRATION-ALL.md` (explicar a instalação e pedir para o usuário mandar "Faça a integração" de novo).

## O que o gerador já fez

- Copiou `database.sql`, `migrations/` e `seeds/` para `Database/`.
- Copiou o client para `Backend/core/database/neon.client.ts` (com `getPool()`), se o projeto tem backend.
- Acrescentou `pg` e `@types/pg` no `Backend/package.json` e `DATABASE_URL` (exemplo) no `Backend/.env.example`.

## Passos

1. **As connection strings vêm do usuário.** Peça a ele que crie o projeto em https://console.neon.tech e copie, em **Connect**:
   - a URL **pooled** (com `-pooler` no host) → `DATABASE_URL` no `Backend/.env`;
   - a URL **direta** (sem `-pooler`) → `DATABASE_URL_UNPOOLED` no `Database/.env` (copie de `Database/.env.example`).

   **Nunca invente a URL** nem a escreva em arquivo versionado. As URLs são pedidas no passo 0 do `INTEGRATION-ALL.md`, antes de editar.
2. **Criar as tabelas**, de um destes jeitos:
   - pelo painel: **SQL Editor** → cole `Database/database.sql` e rode; depois `Database/seeds/01_seed_exemplo.sql`;
   - pelo terminal (precisa do `psql`):
     ```bash
     psql "<DATABASE_URL_UNPOOLED>" -v ON_ERROR_STOP=1 -f Database/database.sql
     psql "<DATABASE_URL_UNPOOLED>" -v ON_ERROR_STOP=1 -f Database/seeds/01_seed_exemplo.sql
     ```
3. **Ligar ao backend (se houver backend):** confira a conexão com um script descartável (não deixe no projeto):
   ```bash
   cd Backend
   npx tsx -e "import { getPool, closePool } from './core/database/neon.client.ts'; const r = await getPool().query('SELECT count(*) FROM public.exemplo'); console.log(r.rows); await closePool();"
   ```
4. Não troque o model da feature `exemplo` para o banco: ele é o exemplo em memória. Features novas usam `getPool()`.

## Como testar

- No SQL Editor do Neon, `SELECT count(*) FROM public.exemplo;` retorna as linhas do seed.
- O script do passo 3 imprime a contagem, sem erro.
- `npm --prefix Backend run typecheck` e `npm --prefix Backend run build` passam.

Pronto quando: o backend lê o Neon pelo `getPool()` e a URL real está só nos `.env` (que o git ignora).
