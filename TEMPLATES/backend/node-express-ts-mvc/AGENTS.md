# Arquitetura do Backend — siga assim

> **Stack:** Node.js 22 + Express + TypeScript estrito + Swagger (`/api/docs`). Pasta: `Backend/`.
> **Padrão:** Clean MVC + Fat Service, organizado por feature.

## Fluxo de uma requisição

`Request → routes → controllers → services → models → banco`

A via é de mão única: uma camada só chama a camada logo abaixo dela. Um controller nunca chama um model direto, e um model nunca conhece HTTP.

## Pastas

```text
Backend/
├── src/server.ts              # Sobe o Express, CORS, Swagger e registra api/index.ts
├── index.ts                   # Reexporta o servidor
├── api/
│   ├── index.ts               # Roteador central: registra as rotas de cada feature
│   └── <feature>/             # Uma pasta por domínio (ex.: exemplo/)
│       ├── routes/            # Verbo + URI → método do controller, com anotações @swagger
│       ├── controllers/       # Só HTTP: lê params/query/body, chama o validator e o service, responde no envelope
│       ├── services/          # Regras de negócio (Fat Service): invariantes, cálculos, orquestração
│       ├── models/            # Só acesso a dados: queries no banco, retorna entidades tipadas
│       ├── dtos/              # Tipos de entrada e saída da feature
│       ├── validators/        # Validação do payload de entrada (retorna { valido, erros })
│       └── test/              # Testes da feature (quando o projeto tem testes)
└── core/                      # Infraestrutura compartilhada (ex.: client do banco em core/database/ ou core/supabase/)
```

## Regras de cada camada

- **routes/**: só mapeia rota para controller e documenta no Swagger. Nada de lógica.
- **controllers/**: valida a entrada com o validator da feature. Entrada inválida → `400` ou `422`. Nunca tem regra de negócio nem query.
- **services/**: toda regra de negócio fica aqui. Lança erros com significado; o controller traduz para HTTP.
- **models/**: só aqui se usa o client do banco (`core/...`). A feature `exemplo` guarda os dados em memória, de propósito, para o template rodar sem banco. **Features novas** usam o client do banco no model.

## Contrato da API

- **Envelope obrigatório** em toda resposta de sucesso:
  ```json
  { "data": { "exemplo": { "id": "uuid", "nome": "Item" }, "meta": { "total": 1, "pagina": 1 } }, "message": "Operação realizada com sucesso." }
  ```
  É proibido dado solto na raiz de `data` e vazar segredo ou hash de senha.
- **Rotas no singular:** `/api/exemplo`, `/api/usuario`. Sub-ações no fim: `DELETE /api/exemplo/:id/hard`, `PATCH /api/exemplo/:id/reativar`.
- **Status HTTP:** `400`/`422` entrada inválida, `401` sem token ou token inválido, `403` sem permissão, `404` não encontrado.
- **Soft delete:** inativar = `status_ativo = false`. `hard delete` só em rota explícita (`/hard`).

## Código

- TypeScript estrito: proibido `any`. `npm run typecheck` deve passar com 0 erros.
- Métodos em `camelCase` (`listar()`, `buscarPorId()`, `desativar()`).
- Imports relativos com extensão `.js` (o projeto usa `NodeNext`).
- Variáveis de ambiente só em `Backend/.env` (modelo em `Backend/.env.example`). Nunca escreva segredo no código.

## Como criar uma feature nova

1. Crie `Backend/api/<feature>/` com `routes/`, `controllers/`, `services/`, `models/`, `dtos/` e `validators/`, copiando o formato de `api/exemplo/`.
2. Registre as rotas em `Backend/api/index.ts`.
3. No model, use o client do banco em `Backend/core/`.
<!-- @if tests -->
4. Crie `Backend/api/<feature>/test/<feature>.test.ts` cobrindo o service e o validator.

## Testes do Backend

- **Ferramenta:** Vitest (`Backend/vitest.config.ts`). Rodar: `npm --prefix Backend test`.
- **Onde ficam:** `Backend/api/<feature>/test/<feature>.test.ts`.
- **O que testar:** regras do service e validações do validator. Para não depender do banco, isole o model (memória ou mock), como `exemplo.test.ts` faz com `ExemploModel.resetarMemoria()`.
- Toda feature nova vem com teste. Teste não se pula nem se apaga para "passar".
<!-- @endif -->
