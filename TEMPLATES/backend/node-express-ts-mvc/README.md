# __PROJECT_NAME__ — Backend (API RESTful)

API RESTful construída com **Node.js**, **Express** e **TypeScript Estrito**, estruturada no padrão **Clean MVC Feature-Driven**.

## Estrutura de Pastas

```text
Backend/
├── src/
│   └── server.ts                  # Ponto de entrada Express + Swagger (/api/docs)
├── api/
│   ├── index.ts                   # Roteador central (/api/*)
│   └── exemplo/                   # Exemplo de Feature (Clean MVC)
│       ├── controllers/           # Controllers (Envelope Pattern)
│       ├── services/              # Regras de negócio da feature
│       ├── models/                # Persistência e acesso a dados
│       ├── routes/                # Rotas Express + documentação @swagger
│       ├── dtos/                  # Contratos de dados
│       ├── validators/            # Validações dos dados
<!-- @if tests -->
│       └── test/                  # Testes unitários com Vitest
<!-- @endif -->
└── core/
    └── <client do banco>/         # Vem da peça de banco escolhida (ex.: database/postgres.client.ts)
```

## Comandos

- `npm run dev` — Inicia em modo desenvolvimento com hot-reload (`tsx watch`).
<!-- @if tests -->
- `npm test` — Executa testes automatizados com Vitest.
<!-- @endif -->
- `npm run typecheck` — Valida tipagem TypeScript (`tsc --noEmit`).
- `npm run build` — Compila TypeScript para `dist/`.
