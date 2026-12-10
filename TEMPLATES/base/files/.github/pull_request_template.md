## 📌 Descrição da Entrega
<!-- Resumo sucinto do que foi implementado, corrigido ou validado neste PR -->

## 🔗 Cards Relacionados
- Closes # <!-- número da issue ou título do card -->

## 🛠️ Alterações por Camada
<!-- @if database -->
- [ ] **Database:** Migrações DDL/DML, seeds ou triggers
<!-- @endif -->
<!-- @if backend -->
- [ ] **Backend:** Controllers, Services, Models, Rotas REST ou WebSocket
<!-- @endif -->
<!-- @if frontend -->
- [ ] **Frontend:** Páginas, Componentes, Hooks, Stores ou Estilos
<!-- @endif -->

## 🧪 Quality Gate (Checklist Obrigatório)
- [ ] `npm run typecheck` executado com **0 erros** de TypeScript (sem uso de `any`)
<!-- @if tests -->
- [ ] `npm test` executado com **100% de testes verdes** no Vitest
<!-- @endif -->
<!-- @if backend -->
- [ ] Respostas da API no padrão **Envelope Categorizado** `{ data: { ... }, message }`
<!-- @endif -->
- [ ] Sem vazamento de chaves ou variáveis de ambiente nos commits
- [ ] Critérios de aceite do card validados manualmente
