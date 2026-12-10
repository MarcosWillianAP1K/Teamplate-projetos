# Testes automatizados — siga assim

- **Rodar tudo:** `npm test` na raiz (roda os testes de cada camada em sequência).
- **Onde ficam e como nomear:** veja a parte "Testes" da arquitetura de cada camada acima.
- **Regra de ouro:** toda feature nova e todo bug corrigido vêm com teste. Um bug corrigido ganha um teste que falharia antes da correção.
- **Proibido:** `it.skip`, `describe.skip`, `.only` esquecido, apagar ou afrouxar um teste para ele passar.
- **Antes de dizer que terminou:** `npm run typecheck` e `npm test` verdes, com a saída real.
