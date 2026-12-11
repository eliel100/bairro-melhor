# Bairro Melhor

Aplicativo web responsivo (PWA) para que moradores cadastrem e acompanhem reclamações ou sugestões de melhorias urbanas nos bairros da cidade, desenvolvido com o **Baia Harness (`v0.4.0`)**.

## Propósito

Facilitar o registro georreferenciado de problemas urbanos (como iluminação pública, sinalização, buracos na via, fios caídos e bueiros abertos) e permitir o acompanhamento do status de cada ocorrência (*Aberta*, *Em análise*, *Resolvida*).

## Funcionalidades

- **Mapa interativo (OpenStreetMap / Leaflet):** visualização das ocorrências por status e marcação de novos pontos diretamente no mapa ou via GPS do navegador.
- **Cadastro de ocorrências:** seleção de categoria, título, descrição, bairro, endereço/referência, foto opcional e identificação opcional do morador.
- **Filtros e acompanhamento:** filtro por categoria, status e bairro, com painel de detalhes e atualização de status.
- **Identidade visual centralizada:** tokens de cor (paleta azul) e tipografia consumidos de [bairro-melhor-identidade](https://github.com/eliel100/bairro-melhor-identidade) (`v0.1.0`).

## Apresentação

- **Vídeo da apresentação:** https://youtu.be/HGN551e2nyY
- **Slides:** [docs/apresentacao.html](docs/apresentacao.html)

## Tecnologias

- **Frontend:** React, TypeScript, Vite, Leaflet
- **Backend:** Node.js 22+ (`node:http` e `node:sqlite` nativo)
- **Testes:** `node --test`

## Como rodar o projeto

Pré-requisito: **Node.js 22** ou superior.

```bash
# 1. Instalar dependências
npm install

# 2. Subir API (porta 3001) e Frontend (porta 5173) em desenvolvimento
npm run dev
```

Acesse `http://localhost:5173` no navegador.

### Outros comandos úteis

```bash
npm test          # Roda os testes automatizados do backend (SQLite e API REST)
npm run typecheck # Verifica os tipos TypeScript
npm run build     # Gera o build de produção em dist/
```
