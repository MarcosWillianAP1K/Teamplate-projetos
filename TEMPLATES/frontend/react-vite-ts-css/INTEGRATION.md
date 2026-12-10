# Integração — Frontend (react-vite-ts-css)

> Arquivo temporário. Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

## Pré-requisitos (confira antes de editar — passo 0 do `INTEGRATION-ALL.md`)

| O que | Obrigatório? | Como conferir | Se faltar (oficial) |
|---|---|---|---|
| Node.js 22+ e npm | Sim | `node -v` (≥ 22) e `npm -v` | https://nodejs.org/pt/download (instalador LTS) |

Obrigatório faltando: **pare antes de editar** e siga o passo 0 do `INTEGRATION-ALL.md` (explicar a instalação e pedir para o usuário mandar "Faça a integração" de novo).

## O que esta peça precisa das outras

- **Backend:** em dev, o Vite repassa `/api` e `/socket.io` para `http://localhost:3000` (veja `server.proxy` no `vite.config.ts`). No Docker, o destino vem de `VITE_BACKEND_PROXY_TARGET=http://backend:3000`. O `VITE_API_URL` no `Frontend/.env` aponta para a API (`http://localhost:3000/api`). Sem backend no projeto, use `VITE_USE_MOCK_DATA=true` para a tela de exemplo funcionar sem API.
- **Banco:** o front **nunca** fala direto com o banco, com uma exceção: se a peça de banco trouxer um client de front (ex.: `src/core/supabase/`), siga o `Database/INTEGRATION.md`. As variáveis desse client já foram acrescentadas no `Frontend/.env.example` e tipadas em `src/vite-env.d.ts`.

## Passos

1. `npm --prefix Frontend install`
2. Copie `Frontend/.env.example` para `Frontend/.env`.
3. Confira que `src/vite-env.d.ts` declara todas as variáveis `VITE_*` do `.env.example`.
4. Se uma peça de banco trouxe componente de front (`.tsx`) sem `.css`, crie o `.css` de mesmo nome ao lado, no padrão do `AGENTS.md`.

## Como testar

```bash
npm --prefix Frontend run typecheck
npm --prefix Frontend test          # só se o projeto tem testes
npm --prefix Frontend run build
npm --prefix Frontend run dev       # abra http://localhost:5173
```

A integração do frontend está pronta quando: typecheck e build passam, os testes (se houver) passam, e a página de exemplo em `http://localhost:5173` carrega a lista vinda da API (ou do mock, se não houver backend), sem erro no console e com os estilos aplicados (cards com borda e grade de 2 colunas em tela larga).
