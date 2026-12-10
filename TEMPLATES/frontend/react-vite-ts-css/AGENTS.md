# Arquitetura do Frontend — siga assim

> **Stack:** React 19 + Vite 7 + CSS puro (um `.css` por componente) + TypeScript estrito + React Router 7. Pasta: `Frontend/`.
> **Padrão:** Feature-Driven, com todo o código de um domínio dentro de `src/features/<feature>/`.

## Pastas

```text
Frontend/src/
├── main.tsx  main.css          # Entrada do React e o ÚNICO CSS global (tokens de cor, reset, #root)
├── App.tsx                     # RouterProvider (não desenha nada: sem .css)
├── routes/                     # Rotas da aplicação (index.tsx) e constantes de caminho (utils/Path.ts)
├── layout/                     # MainLayout.tsx + MainLayout.css: casca comum (header, <Outlet />, footer)
├── core/api/                   # http-client.ts (client HTTP único) e endpoints.ts (dicionário de URLs)
├── features/<feature>/         # Um domínio de negócio por pasta (ex.: exemplo/)
│   ├── pages/                  # Casca da tela (ExemploPage.tsx + ExemploPage.css)
│   ├── components/             # Componentes visuais só desta feature (CardExemplo.tsx + CardExemplo.css)
│   ├── services/               # Chamadas à API usando `http` de core/api
│   ├── types/                  # Tipos e contratos da feature
│   └── index.ts                # O que a feature exporta para fora (ex.: a página)
├── shared/
│   ├── components/ui/          # Componentes reutilizáveis (Button.tsx + Button.css)
│   ├── lib/utils.ts            # cn(): junta classes condicionais (clsx)
│   ├── types/                  # Tipos globais da API (envelope de resposta)
│   └── utils/request.ts        # Motor do client HTTP (createHttpClient, HttpError)
```

## Regras

- **Uma feature não importa arquivos internos de outra.** Para reaproveitar algo, mova-o para `shared/`. Fora da feature, importe só pelo `index.ts` dela.
- **Toda chamada HTTP passa por `http`** (`src/core/api/http-client.ts`) dentro de `features/<feature>/services/`. Componentes e páginas não usam `fetch` direto.
- **URLs da API** ficam no dicionário `src/core/api/endpoints.ts`, nunca escritas soltas no código.
- **A API responde no envelope** `{ data: { <entidade>: ... }, message }` (tipos em `shared/types/api/`). Leia sempre `data.<entidade>`.
- **Estilo — um `.css` por `.tsx` que desenha na tela:** todo componente, página ou layout `Nome.tsx` (o que renderiza elementos visíveis) tem um `Nome.css` **na mesma pasta**, importado no topo do próprio `.tsx` (`import "./Nome.css";`). `.tsx` que não desenha nada (`App.tsx`, `routes/index.tsx`, providers) **não** tem `.css`. O único CSS global é o `main.css`. Sem Tailwind, sem CSS-in-JS, sem pasta `styles/` separada.
- **Nomes de classe com o prefixo do componente (BEM):** `.card-exemplo`, `.card-exemplo__nome`, `.button--primary`. CSS puro é global: o prefixo evita que um componente estrague o outro. Um `.css` só estiliza as classes do seu componente.
- **Cores, raio e fonte vêm das variáveis de `main.css`** (`var(--primary)`, `var(--border)`, `var(--radius)`), não de valores hex soltos. Cor nova? Crie a variável em `main.css` (e no `.dark`).
- **Classes condicionais com `cn()`:** `cn("button", "button--" + variant, className)`.
- **Estado global:** quando for necessário, use uma store por feature em `features/<feature>/store/`. Estado local fica no componente.
- **Variáveis de ambiente:** só as `VITE_*` em `Frontend/.env` (modelo em `.env.example`), tipadas em `src/vite-env.d.ts`. Nunca ponha chave secreta no front, porque tudo nele é público.
- **TypeScript estrito:** proibido `any`. O `npm run typecheck` deve passar com 0 erros.
- **Alias `@/`** aponta para `src/` (ex.: `import { http } from "@/core/api"`).

## Como criar uma feature nova

1. Crie `Frontend/src/features/<feature>/` com `pages/`, `components/`, `services/`, `types/` e `index.ts`, copiando o formato de `features/exemplo/`. Cada `.tsx` novo nasce com o seu `.css`.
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
