# Integração — <Camada> (<id-da-peça>)

> Arquivo temporário. Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

## Pré-requisitos (confira antes de editar — passo 0 do `INTEGRATION-ALL.md`)

| O que | Obrigatório? | Como conferir | Se faltar (oficial) |
|---|---|---|---|
| <ferramenta da stack, ex.: Python 3.12+> | Sim | `<comando de versão, ex.: python --version>` | <link oficial de download; sem download, a documentação oficial> |

Obrigatório faltando: **pare antes de editar** e siga o passo 0 do `INTEGRATION-ALL.md` (explicar a instalação e pedir para o usuário mandar "Faça a integração" de novo).

## O que o gerador já fez

- <o que o script já resolveu: arquivos copiados, envs injetadas, dependências>

## Passos

1. <comando de instalação desta stack, ex.: `cd Backend && pip install -r requirements.txt`>
2. Copie `<Pasta>/.env.example` para `<Pasta>/.env`.
3. <cola com as outras peças: client do banco, URL da API, CORS...>

## Como testar

```bash
<checagem de tipos/compilação>
<testes, se o projeto tem testes>
<build>
<subir em modo dev>
```

A integração desta peça está pronta quando: <critério objetivo, ex.: GET http://localhost:8000/api/exemplo responde no envelope>.
