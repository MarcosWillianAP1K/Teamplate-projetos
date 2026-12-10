Só peças de **banco** têm `adapters/`. Cada subpasta `<tipo>-<linguagem>` (ex.: `backend-node`,
`backend-python`, `frontend-react`) é copiada para dentro da pasta da peça daquele tipo e linguagem.
Exemplo: `adapters/backend-node/core/database/client.ts` vira `Backend/core/database/client.ts`.
Apague esta pasta se a peça não for de banco.
