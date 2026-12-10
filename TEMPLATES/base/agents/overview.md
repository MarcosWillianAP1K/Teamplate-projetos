# __PROJECT_NAME__ — Arquitetura e regras do projeto

> Este arquivo é a arquitetura do projeto. Siga à risca: toda mudança no código respeita as seções abaixo.
> Mudou a arquitetura? Atualize este arquivo no mesmo PR.

## Visão geral

### Stack

<!-- @inject STACK_TABLE -->

### Estrutura de pastas

<!-- @inject PROJECT_TREE -->

### Regras gerais (valem para todas as camadas)

- **Escopo:** faça só o que a tarefa pede. Refatoração ou "melhoria" fora do escopo vira sugestão, não código.
- **TypeScript estrito:** proibido `any`, `@ts-ignore` e cast inseguro.
- **Evidência antes de afirmar:** não diga que algo funciona sem rodar o comando de verificação e ver a saída.
- **Bug:** reproduza, ache a causa e corrija ali. Nada de `try/catch` vazio nem teste pulado para esconder o sintoma.
- **Segredos:** nunca em código, commit ou log. Variáveis de ambiente ficam no `.env` de cada pasta (modelo no `.env.example`, que é versionado). O `.env` não é versionado.
- **Nomes:** código e comentários em português do Brasil, seguindo os nomes que já existem (`camelCase` em funções e métodos, `PascalCase` em componentes e classes, `snake_case` no banco).
