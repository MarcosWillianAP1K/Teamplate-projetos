# Mapa do projeto (o "brain")

Tudo o que alguém (pessoa ou IA) precisa saber sobre **o que** o projeto é e **por que** as decisões foram tomadas. O **como** o código é organizado está em [architecture.md](../architecture.md).

## Seções e ordem de preenchimento

| # | Pasta | Responde | Preencha quando |
|---|---|---|---|
| 1 | [01-visao-geral](01-visao-geral/README.md) | Que problema resolvemos? Para quem? O que está fora do escopo? | Antes de qualquer código |
| 2 | [02-engenharia-requisitos](02-engenharia-requisitos/README.md) | O que o sistema precisa fazer (RF), com que qualidade (RNF) e sob que regras (RN)? | Depois da visão geral |
| 3 | [03-diagramas-arquiteturais](03-diagramas-arquiteturais/README.md) | Como as partes se conectam? Quais são as tabelas? | Ao modelar o banco e os fluxos principais |
| 4 | [04-arquitetura-e-contratos](04-arquitetura-e-contratos/README.md) | Quais endpoints, formatos e regras de segurança? | Antes de implementar cada endpoint |
| 5 | [05-sprints-e-evolucao](05-sprints-e-evolucao/README.md) | O que mudou, por quê e o que vem depois? | A cada release ou decisão importante |
| 6 | [06-qualidade-e-testes](06-qualidade-e-testes/README.md) | Como sabemos que funciona? | Junto com cada feature |

## Regras

- **Uma fonte de verdade por assunto.** Requisito só em `02`, contrato de API só em `04`. Os outros lugares linkam, não copiam.
- **Requisitos com código:** `RF01`, `RNF01`, `RN01`. Cards, testes e diagramas citam esses códigos.
- **Nada inventado.** Sem informação do usuário, deixe a seção com o roteiro "O que documentar" e uma pergunta pendente, em vez de preencher com suposições.
- **Diagramas em Mermaid**, dentro do Markdown, para versionar junto com o código.
- Mudou uma decisão? Registre em `05` (ADR curto: contexto, decisão, consequência) e atualize a seção afetada.
