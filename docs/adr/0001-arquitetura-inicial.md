# ADR 0001: Arquitetura inicial do Bairro Melhor

- **Status:** Aceito
- **Data:** 2026-12-10
- **Ticket:** #1

## Contexto

Precisamos construir o MVP do **Bairro Melhor**, um aplicativo para moradores cadastrarem e acompanharem reclamações ou sugestões de melhorias nos bairros (iluminação, sinalização, buracos, fios caídos, bueiros abertos, outros), marcando o ponto no mapa. O projeto roda localmente no Windows (Node 22+) e deve funcionar bem em celular e desktop.

## Decisão

1. **Frontend Web App responsivo (PWA) com React + TypeScript + Vite:** funciona no navegador de celulares e computadores sem exigir publicação em loja de aplicativos e consome diretamente os tokens de `identidade/identidade.css` e `identidade/fontes.css`.
2. **Mapa com Leaflet + OpenStreetMap:** gratuito, sem chave de API paga e leve para marcar pontos e usar GPS do navegador.
3. **Backend Node.js (API REST JSON) com `node:sqlite` (nativo do Node 22):** evita problemas de compilação nativa no Windows (`node-gyp`) e persiste os dados localmente em arquivo SQLite (`data/bairro-melhor.db`, ignorado pelo Git).
4. **Testes:** `node --test` para o backend e validação de build/tipos (`tsc --noEmit` + `vite build`) no frontend.

## Consequências

- Instalação simples (`npm install`), sem dependências nativas C++ para banco de dados.
- A pasta `data/` e `uploads/` (se houver) ficam no `.gitignore`.
- O contrato REST (`/api/ocorrencias`) separa claramente o frontend do armazenamento, permitindo migrar para PostgreSQL/nuvem no futuro sem reescrever a interface.
