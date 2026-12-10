# Integração — <Camada> (<id-da-peça>)

> Arquivo temporário. Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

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
