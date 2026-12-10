# Integração — Backend (node-express-ts-mvc)

> Arquivo temporário. Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

## Pré-requisitos (confira antes de editar — passo 0 do `INTEGRATION-ALL.md`)

| O que | Obrigatório? | Como conferir | Se faltar (oficial) |
|---|---|---|---|
| Node.js 22+ e npm | Sim | `node -v` (≥ 22) e `npm -v` | https://nodejs.org/pt/download (instalador LTS) |

Obrigatório faltando: **pare antes de editar** e siga o passo 0 do `INTEGRATION-ALL.md` (explicar a instalação e pedir para o usuário mandar "Faça a integração" de novo).

## O que esta peça precisa das outras

- **Banco:** o client do banco vem da peça de banco e fica em `Backend/core/` (ex.: `core/database/postgres.client.ts` ou `core/supabase/supabase.client.ts`). Siga o `Database/INTEGRATION.md` para ativá-lo. Se não houver pasta `Database/`, o backend roda só com a feature `exemplo` em memória: não há nada a ligar.
- **Frontend:** o front chama `http://localhost:3000/api` (ou `/api` pelo proxy do Vite). Confira que `CORS_ORIGIN` no `Backend/.env` é a URL do front (`http://localhost:5173`).

## Passos

1. `npm --prefix Backend install`
2. Copie `Backend/.env.example` para `Backend/.env` (sem trocar os valores de exemplo por segredos inventados).
3. Faça o passo do banco descrito no `Database/INTEGRATION.md`, se houver.
4. Não reescreva a feature `exemplo` para usar o banco: ela é o exemplo em memória. Features novas usam o client.

## Como testar

```bash
npm --prefix Backend run typecheck
npm --prefix Backend test          # só se o projeto tem testes
npm --prefix Backend run build
npm --prefix Backend run dev       # depois abra http://localhost:3000/ e http://localhost:3000/api/docs
```

A integração do backend está pronta quando: typecheck e build passam, os testes (se houver) passam, `GET http://localhost:3000/api/exemplo` responde no envelope `{ data, message }` e o Swagger abre.
