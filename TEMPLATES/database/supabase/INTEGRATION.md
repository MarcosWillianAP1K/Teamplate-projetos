# Integração — Banco Supabase (supabase)

> Arquivo temporário. Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

## Pré-requisitos (confira antes de editar — passo 0 do `INTEGRATION-ALL.md`)

| O que | Obrigatório? | Como conferir | Se faltar (oficial) |
|---|---|---|---|
| Conta e projeto no Supabase | Sim (as chaves vêm de lá) | o usuário confirma que tem o projeto criado | https://supabase.com/dashboard (guia: https://supabase.com/docs/guides/getting-started) |

Obrigatório faltando: **pare antes de editar** e siga o passo 0 do `INTEGRATION-ALL.md` (explicar a instalação e pedir para o usuário mandar "Faça a integração" de novo).

## O que o gerador já fez

- Copiou o client do backend para `Backend/core/supabase/supabase.client.ts`, se o projeto tem backend.
- Copiou a configuração do front para `Frontend/src/core/supabase/supabase.client.ts`, se o projeto tem frontend.
- Acrescentou `@supabase/supabase-js` no `Backend/package.json`.
- Acrescentou as variáveis `SUPABASE_*` no `Backend/.env.example` e `VITE_SUPABASE_*` no `Frontend/.env.example`, no `src/vite-env.d.ts`, no Dockerfile do front, no compose e no CI.

## Passos

1. **As chaves reais são do usuário.** Pergunte se ele já tem um projeto no Supabase. Se tiver, peça que ele mesmo cole `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` no `Backend/.env`, e as `VITE_SUPABASE_*` no `Frontend/.env`. Você não digita nem inventa chave.
2. Peça ao usuário para rodar `Database/database.sql` e depois `Database/seeds/01_seed_exemplo.sql` no SQL Editor do Supabase (passo a passo em `Database/README.md`).
3. Não troque o model da feature `exemplo` para o Supabase: ele é o exemplo em memória. Features novas usam o client `supabase`.

## Como testar

- **Sem chaves reais:** typecheck, testes e build precisam passar com os valores de exemplo do `.env.example`. O client cria a conexão sem chamar a rede.
- **Com chaves reais:** confira a conexão com um script descartável (não deixe no projeto):
  ```bash
  cd Backend
  npx tsx -e "import { supabase } from './core/supabase/supabase.client.ts'; const { count, error } = await supabase.from('exemplo').select('*', { count: 'exact', head: true }); console.log({ count, error });"
  ```
  Tem que imprimir `error: null`.
- As chaves do Supabase são pedidas no passo 0 do `INTEGRATION-ALL.md`, antes de editar. Sem elas a integração não começa; com elas, vai até o fim.
