# __PROJECT_NAME__ — Frontend (React 19 + Vite + CSS por componente)

Camada de interface construída segundo o padrão **Feature-Driven Clean Architecture**. Sem Tailwind: cada `Nome.tsx` que desenha na tela (componente, página, layout) tem o seu `Nome.css` na mesma pasta.

## Estrutura de Pastas

```text
Frontend/src/
├── main.tsx / main.css             # Ponto de entrada React 19 e estilos globais (variáveis de cor)
├── App.tsx                         # RouterProvider central (sem .css: não desenha nada)
├── routes/                         # Roteamento central com MainLayout
├── layout/                         # MainLayout (casca estrutural simples)
├── core/                           # Cliente HTTP base e dicionário de endpoints
├── features/
│   └── exemplo/                    # Exemplo de estrutura de funcionalidade
│       ├── pages/                  # Página da feature (ExemploPage.tsx)
│       ├── components/             # Componente visual da feature (CardExemplo.tsx)
│       ├── services/               # Chamadas HTTP (exemplo.service.ts)
│       └── types/                  # Tipagens TypeScript da feature
├── shared/
│   ├── components/ui/              # Componentes visuais compartilhados (ex: Button.tsx)
│   ├── lib/                        # Utilitários (cn com clsx)
<!-- @if tests -->
│   │   └── utils.test.ts           # Teste de exemplo (Vitest)
<!-- @endif -->
│   ├── types/                      # Tipagens globais da API
│   └── utils/                      # Motor HTTP fetch (request.ts)
```

## Comandos

- `npm run dev` — Vite em `http://localhost:5173` (proxy de `/api` para o backend).
- `npm run typecheck` — Valida a tipagem (`tsc --noEmit`).
- `npm run build` — Build de produção em `dist/`.
<!-- @if tests -->
- `npm test` — Testes com Vitest + happy-dom.
<!-- @endif -->
