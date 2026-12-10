# Integração — Banco PostgreSQL (postgres-docker)

> Arquivo temporário. Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

## Pré-requisitos (confira antes de editar — passo 0 do `INTEGRATION-ALL.md`)

| O que | Obrigatório? | Como conferir | Se faltar (oficial) |
|---|---|---|---|
<!-- @if docker -->
| Docker (já conferido no passo 0) | Sim | `docker compose version` | https://docs.docker.com/get-started/get-docker/ |
| Cliente `psql` | Não (o Adminer substitui) | `psql --version` | https://www.postgresql.org/download/ |
<!-- @endif -->
<!-- @if !docker -->
| PostgreSQL 16 (servidor + `psql`) | Sim | `psql --version` (≥ 16) | https://www.postgresql.org/download/ |
<!-- @endif -->

Obrigatório faltando: **pare antes de editar** e siga o passo 0 do `INTEGRATION-ALL.md` (explicar a instalação e pedir para o usuário mandar "Faça a integração" de novo).

## O que o gerador já fez

- Copiou o client para `Backend/core/database/postgres.client.ts`, se o projeto tem backend.
- Acrescentou `pg` e `@types/pg` no `Backend/package.json`.
- Acrescentou as variáveis `DB_*`, `DATABASE_URL` e `JWT_*` no `Backend/.env.example`.
- Com Docker, colocou o serviço `postgres` + `adminer` no `docker-compose.yml` e as variáveis de conexão no serviço `backend`, com `DB_HOST: postgres`.

## Passos (1/2) — subir o banco

- **Com Docker:** copie `Database/.env.example` para `Database/.env` e rode `npm run db:up` (ou `docker compose up -d postgres` na raiz). O `database.sql` e o seed rodam sozinhos na primeira subida. Para recriar do zero: `npm run db:reset`.
- **Sem Docker:** instale um PostgreSQL 16 local, crie o banco `__PROJECT_SNAKE___db` e rode:
  ```bash
  psql -U postgres -d __PROJECT_SNAKE___db -f Database/database.sql
  psql -U postgres -d __PROJECT_SNAKE___db -f Database/seeds/01_seed_exemplo.sql
  ```
  Depois ajuste `DB_*` e `DATABASE_URL` no `Backend/.env`, se o usuário ou a senha forem diferentes. Se não houver Postgres instalado, **pare e avise o usuário**; não invente outra solução.

## Passos (2/2) — ligar ao backend (se houver backend)

1. Em `Backend/core/database/postgres.client.ts`, descomente o bloco do `Pool` (o `import { Pool } from 'pg'` vai para o topo do arquivo, junto dos outros imports) e exporte `pool`.
2. Confira a conexão com um script descartável (não deixe no projeto):
   ```bash
   cd Backend
   npx tsx -e "import { pool } from './core/database/postgres.client.ts'; const r = await pool.query('SELECT count(*) FROM public.exemplo'); console.log(r.rows); await pool.end();"
   ```
   Tem que imprimir a contagem, sem erro.
3. Não troque o model da feature `exemplo` para o banco: ele é o exemplo em memória. Features novas usam o `pool`.

## Como testar

- O banco responde: `SELECT count(*) FROM public.exemplo;` retorna as linhas do seed (pelo Adminer em `http://localhost:8080` ou pelo `psql`).
- O backend conecta (passo 2 acima).
- Se o projeto tem testes e Docker: `npm run test:database` passa.
