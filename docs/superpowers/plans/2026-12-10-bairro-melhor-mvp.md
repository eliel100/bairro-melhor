> **Linha de partida (sessão nova):** `tools/ah open mvp-inicial --plano docs/superpowers/plans/2026-12-10-bairro-melhor-mvp.md` e "execute o plano"

# Plano de Implementação: MVP do Bairro Melhor

**Spec:** [2026-12-10-bairro-melhor-mvp-design.md](../specs/2026-12-10-bairro-melhor-mvp-design.md)  
**Ticket:** #1

## Tarefa 1: Estrutura do projeto Node/TypeScript e `.gitignore`
**Nível:** leve
- Criar `package.json` na raiz com scripts `dev`, `build`, `test` e `typecheck`.
- Configurar `.gitignore` para `node_modules/`, `dist/`, `data/`, `.env`.
- Configurar `ci.comandoDeTeste` em `.harness/config.json` após os primeiros testes.

## Tarefa 2: Camada de banco de dados (`node:sqlite`) e validação (TDD)
**Nível:** medio
- Escrever testes primeiro (`teste/ocorrencias.test.mjs`) cobrindo criação, listagem com filtros, validação de campos/enums e atualização de status.
- Implementar `server/db.mjs` e `server/ocorrencias.mjs` usando `node:sqlite` (`DatabaseSync`).
- Garantir que `npm test` passe.

## Tarefa 3: Servidor HTTP REST (`/api/health`, `/api/ocorrencias`) (TDD)
**Nível:** medio
- Escrever testes de integração HTTP (`teste/api.test.mjs`) para `GET`, `POST` e `PATCH`.
- Implementar `server/app.mjs` e `server/index.mjs` (porta configurável, servindo API e estáticos em produção).
- Garantir que `npm test` passe.

## Tarefa 4: Frontend React + TypeScript + Vite com Identidade Visual e Leaflet
**Nível:** alto
- Configurar Vite (`vite.config.ts` com proxy `/api` para o backend) e `tsconfig.json`.
- Importar `identidade/fontes.css` e `identidade/identidade.css` no `src/main.tsx` sem cores hexadecimais manuais nos estilos.
- Implementar mapa interativo (Leaflet), listagem/filtros, detalhe com atualização de status e formulário de nova ocorrência com GPS/clique no mapa e foto opcional.
- Validar com `npm run typecheck`, `npm run build` e `tools/ah identidade cores`.

## Tarefa 5: Revisão, verificação e integração na `dev`
**Nível:** medio
- Rodar `npm test`, `npm run typecheck`, `npm run build` e `tools/ah doctor`.
- Registrar evidências no ticket `#1`, fazer merge na `dev` e fechar a frente com `tools/ah close`.
