# Spec: MVP do Bairro Melhor

**Ticket:** #1  
**Data:** 2026-12-10

## Objetivo

Permitir que qualquer morador registre uma ocorrência (reclamação ou sugestão de melhoria) marcando um ponto no mapa da cidade, escolhendo uma categoria e descrevendo o problema, além de consultar e atualizar o status das ocorrências registradas.

## Modelo de Dados (`ocorrencias`)

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| `id` | INTEGER PK | Sim | Auto incremento |
| `titulo` | TEXT | Sim | Resumo curto (ex.: "Poste apagado na esquina") |
| `descricao` | TEXT | Sim | Detalhes do problema ou sugestão |
| `categoria` | TEXT | Sim | `iluminacao` \| `sinalizacao` \| `buraco` \| `fio_caido` \| `bueiro_aberto` \| `outros` |
| `status` | TEXT | Sim | Padrão `aberta`; aceita `aberta` \| `em_analise` \| `resolvida` |
| `latitude` | REAL | Sim | Coordenada marcada no mapa ou via GPS |
| `longitude` | REAL | Sim | Coordenada marcada no mapa ou via GPS |
| `endereco` | TEXT | Não | Rua, número ou ponto de referência |
| `bairro` | TEXT | Não | Nome do bairro |
| `autor_nome` | TEXT | Não | Identificação opcional do morador |
| `autor_contato` | TEXT | Não | Telefone ou e-mail opcional |
| `foto_data_url` | TEXT | Não | Imagem comprimida/redimensionada em data URL (limite de tamanho na API) |
| `criado_em` | TEXT | Sim | ISO 8601 UTC |
| `atualizado_em` | TEXT | Sim | ISO 8601 UTC |

## Contrato da API REST (`/api`)

- `GET /api/health` → `200 { "ok": true }`
- `GET /api/ocorrencias` → Lista ocorrências ordenadas da mais recente para a mais antiga, com filtros opcionais `?categoria=...&status=...&bairro=...`.
- `POST /api/ocorrencias` → Valida campos obrigatórios e enums, cria ocorrência com status `aberta` e retorna `201` com o registro criado. Erros de validação retornam `400 { "erro": "..." }`.
- `PATCH /api/ocorrencias/:id/status` → Atualiza `status` (`aberta`, `em_analise`, `resolvida`) e `atualizado_em`; retorna `200` ou `404`.

## Telas e Fluxos

1. **Cabeçalho:** Marca **Bairro Melhor** (identidade azul), botão principal **"Nova ocorrência"** e alternância entre visão **Mapa** e **Lista** (além de filtro por categoria e status).
2. **Mapa + Lista de Ocorrências:**
   - Marcadores coloridos no mapa (OpenStreetMap/Leaflet) por status/categoria.
   - Cards com título, categoria, bairro/endereço, status e data.
   - Ao clicar em uma ocorrência, abre o detalhe com opção de atualizar status.
3. **Formulário "Nova ocorrência":**
   - Seleção do ponto clicando no mapa ou botão **"Usar minha localização"** (GPS).
   - Categoria, título, descrição, endereço/referência, bairro, foto opcional e identificação opcional.

## Identidade Visual

- Importar `identidade/fontes.css` e `identidade/identidade.css` no root da aplicação.
- Usar apenas variáveis semânticas (`--acao-primaria-fundo`, `--fundo-base`, `--texto-principal`, etc.), sem cores hexadecimais escritas à mão nos estilos da aplicação.
