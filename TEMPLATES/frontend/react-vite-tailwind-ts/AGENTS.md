# Arquitetura do Frontend — siga assim

> **Stack:** React 19 + Vite 7 + Tailwind CSS v4 + TypeScript estrito + React Router 7. Pasta: `Frontend/`.
> **Padrão:** Feature-Driven, com todo o código de um domínio dentro de `src/features/<feature>/`.

## Pastas

```text
Frontend/src/
├── main.tsx  App.tsx           # Entrada do React e RouterProvider
├── routes/                     # Rotas da aplicação (index.tsx) e constantes de caminho (utils/Path.ts)
├── layout/                     # MainLayout: casca comum (header, main com <Outlet />, footer)
├── core/api/                   # http-client.ts (client HTTP único) e endpoints.ts (dicionário de URLs)
├── features/<feature>/         # Um domínio de negócio por pasta (ex.: exemplo/)
│   ├── pages/                  # Casca da tela: compõe componentes e chama services
│   ├── components/             # Componentes visuais só desta feature
│   ├── services/               # Chamadas à API usando `http` de core/api
│   ├── types/                  # Tipos e contratos da feature
│   └── index.ts                # O que a feature exporta para fora (ex.: a página)
├── shared/
│   ├── components/ui/          # Componentes visuais reutilizáveis (ex.: Button.tsx)
│   ├── lib/utils.ts            # cn(): junta classes com clsx + tailwind-merge
│   ├── types/                  # Tipos globais da API (envelope de resposta)
│   └── utils/request.ts        # Motor do client HTTP (createHttpClient, HttpError)
└── styles/index.css            # Tailwind v4 com os tokens de cor primary e secondary
```

## Regras

- **Uma feature não importa arquivos internos de outra.** Para reaproveitar algo, mova-o para `shared/`. Fora da feature, importe só pelo `index.ts` dela.
- **Toda chamada HTTP passa por `http`** (`src/core/api/http-client.ts`) dentro de `features/<feature>/services/`. Componentes e páginas não usam `fetch` direto.
- **URLs da API** ficam no dicionário `src/core/api/endpoints.ts`, nunca escritas soltas no código.
- **A API responde no envelope** `{ data: { <entidade>: ... }, message }` (tipos em `shared/types/api/`). Leia sempre `data.<entidade>`.
- **Estilo:** classes do Tailwind direto no JSX, com `cn()` para classes condicionais. As cores da marca vêm dos tokens `primary`/`secondary` em `styles/index.css`, não de valores hex soltos.
- **Estado global:** quando for necessário, use uma store por feature em `features/<feature>/store/`. Estado local fica no componente.
- **Variáveis de ambiente:** só as `VITE_*` em `Frontend/.env` (modelo em `.env.example`), tipadas em `src/vite-env.d.ts`. Nunca ponha chave secreta no front, porque tudo nele é público.
- **TypeScript estrito:** proibido `any`. O `npm run typecheck` deve passar com 0 erros.
- **Alias `@/`** aponta para `src/` (ex.: `import { http } from "@/core/api"`).

## Como criar uma feature nova

1. Crie `Frontend/src/features/<feature>/` com `pages/`, `components/`, `services/`, `types/` e `index.ts`, copiando o formato de `features/exemplo/`.
2. Adicione as URLs em `src/core/api/endpoints.ts`.
3. Registre a página em `src/routes/index.tsx` e o caminho em `src/routes/utils/Path.ts`.
<!-- @if tests -->
4. Crie os testes ao lado do código, como `<arquivo>.test.ts(x)`.

## Testes do Frontend

- **Ferramenta:** Vitest com ambiente `happy-dom` (configurado no bloco `test` do `vite.config.ts`). Rodar: `npm --prefix Frontend test`.
- **Onde ficam:** ao lado do arquivo testado, com o sufixo `.test.ts` ou `.test.tsx` (exemplo: `src/shared/lib/utils.test.ts`).
- **O que testar:** funções puras (`shared/lib`, `shared/utils`), services (com o `http` mockado) e componentes com regra de exibição.
- Toda feature nova vem com teste. Teste não se pula nem se apaga para "passar".
<!-- @endif -->
