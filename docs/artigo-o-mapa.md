# Bairro Melhor com Baia Harness: Delegação, Limites de Ambiente e Aprendizados com Agente de Código

**Autor:** Eliel (`eliel100`)  
**Instituição:** Instituto Federal Sul-rio-grandense (IFSul) – Câmpus Passo Fundo  
**E-mail:** `spieckertsilveiracc@gmail.com`

---

## Resumo

Este artigo relata, em primeira pessoa, a experiência de iniciar um projeto real do zero — o aplicativo web responsivo **Bairro Melhor** — utilizando um agente de código (Gemini via Antigravity) sob as regras do **Baia Harness (`v0.4.0`)** [Bernardi 2026]. O trabalho documenta desde a preparação do ambiente (instalação do GitHub CLI, criação dos repositórios e configuração da identidade visual em azul) até a implementação do MVP com React, TypeScript, Leaflet e SQLite nativo do Node 22. Os registros mostram que o agente acelerou a entrega do esqueleto, dos testes automatizados (`8/8` passando no backend e `210` testes na identidade visual) e da interface sem cores escritas à mão, mas exigiu intervenção humana na autenticação do GitHub, na escolha de fluxo quando o agente não possuía adaptador nativo de ganchos e na compreensão de comandos do git e do workspace.

---

## 1. Curiosidade e hipótese

Este artigo sintetiza meu trabalho final na disciplina de Programação Agêntica [Bernardi 2026], escrito para servir de mapa a quem for iniciar um projeto semelhante no próximo semestre.

> **Proposta registrada em 03/12/2026, à noite (21:30):**  
> **Pergunta:** Consigo confiar em um agente de código para preparar um projeto do zero seguindo um harness de desenvolvimento, conectar ao GitHub, configurar identidade visual e implementar um aplicativo funcional sem que eu domine todos os comandos? E como eu percebo quando ele erra ou trava?  
> **Hipótese (escrita em 2026-12-03):** Espero que o agente acerte a criação dos arquivos, a estrutura do banco e a interface básica, mas trave ou erre na integração com o ambiente local (permissões, autenticação no GitHub, escolha de ramos) e em detalhes que só aparecem quando eu tentar abrir ou usar o sistema na prática. Também é provável que surjam erros e limitações visíveis até mesmo ao usar o site normalmente, sem precisar olhar o código.

---

## 2. Cenário e como observei

O sistema construído é o **Bairro Melhor**, um aplicativo web responsivo (PWA) para que moradores cadastrem e acompanhem reclamações ou sugestões de melhoria urbana (iluminação, sinalização, buracos, fios caídos, bueiros abertos e outros), marcando o ponto exato no mapa da cidade ou usando o GPS do celular.

**Divisão do trabalho:** Este trabalho foi realizado individualmente por mim, em interação direta com o agente Gemini no Antigravity.

**Procedimento e ferramentas:**
- **Agente:** Gemini (via Antigravity), operando no Windows nativo com Node.js `v22.14.0` e Git `2.55.0.windows.4`.
- **Harness:** Baia Harness (`elderbernardiifsul/agent-harness`, tag `v0.4.0`, commit `4644804356370361f6f4106c7b0b699837f49009`), instalado em cache local.
- **Registros:** Todas as decisões, especificações e planos foram versionados no repositório privado `eliel100/bairro-melhor` (ramo `dev`, commits `6ef498c` e `2e15426`, ticket `#1`) e no repositório de identidade `eliel100/bairro-melhor-identidade` (tag `v0.1.0`, commit `8d8326f`).

---

## 3. O que aconteceu

### 3.1. Preparação do ambiente e conexão com o GitHub (04/12 a 10/12/2026)
No início, o GitHub CLI (`gh`) não estava instalado na máquina. Optei por instalá-lo via `winget` (`gh` v2.106.1) para permitir que o harness criasse repositórios e rótulos automaticamente. Como o login (`gh auth login`) exige autorização interativa no navegador, executei o comando manualmente no PowerShell e confirmei a autenticação na conta `eliel100`.

Com o `gh` autenticado, o agente criou o repositório privado `eliel100/bairro-melhor`, inicializou o Baia Harness `v0.4.0` (sigla `el`) e instalou o método com as coleções Superpowers (`7.0.2`) e Matt Pocock (`1.3.2`). Um ponto de atenção imediato foi que o método do harness aceita apenas `claude-code`, `codex` e `opencode` em `extensoes.metodo.agentes`. Ao tentar configurar uma lista vazia para o Gemini, o comando `tools/ah metodo instalar` recusou; mantivemos `["claude-code"]` para instalar as skills em `.claude/skills/` e seguimos sem adaptador nativo de ganchos, passando `AH_SESSAO=el-gemini` manualmente.

### 3.2. Identidade visual em azul (`v0.1.0`)
Como o projeto possui interface, criamos o repositório `eliel100/bairro-melhor-identidade` a partir do modelo oficial. Ajustamos `identidade.config.json` para **Bairro Melhor** e apontamos os tokens semânticos de ação primária e links (`claro.json` e `escuro.json`) para a família `{cor.azul.*}`. Na validação, `200` de `210` testes passaram na primeira execução dentro da sandbox, e os `15/15` testes de `instalar.test.mjs` passaram fora da sandbox. Publicamos a tag `v0.1.0` e instalamos os `50` arquivos de tokens e marca no projeto principal.

### 3.3. Especificação, plano e implementação do MVP (10/12/2026)
Seguindo a trilha `Spec e plano` do método, abrimos o ticket `#1` no GitHub e a frente `el-1 mvp-inicial` (`tools/ah open`). Foram escritos e commitados (`6ef498c`) o glossário (`GLOSSARY.md`), o registro de arquitetura (`docs/adr/0001-arquitetura-inicial.md`), a especificação e o plano de 5 tarefas.

Na execução, o projeto ficou dividido de forma clara entre servidor, interface, testes e identidade visual:
- **Backend (`server/`):** `server/db.mjs` abre o banco SQLite nativo do Node 22 (`node:sqlite`) e cria a tabela `ocorrencias`; `server/ocorrencias.mjs` concentra as regras de negócio (validação de campos obrigatórios, categorias permitidas, coordenadas e limite de tamanho de foto); e `server/app.mjs` expõe a API REST (`/api/health`, `GET/POST /api/ocorrencias` e `PATCH /api/ocorrencias/:id/status`), além de servir o frontend compilado em produção. A suíte `teste/ocorrencias.test.mjs` e `teste/api.test.mjs` validou `8/8` casos automatizados.
- **Frontend (`src/`):** `src/App.tsx` coordena o layout responsivo (mapa e lista lateral no desktop, abas no celular) e os filtros por categoria, status e bairro. O componente `MapaOcorrencias.tsx` renderiza o mapa do OpenStreetMap via Leaflet com marcadores coloridos por status e permite clicar no mapa para marcar um novo ponto; `FormularioOcorrencia.tsx` reúne o botão de GPS do navegador, seleção de categoria, endereço, foto opcional e identificação opcional; e `DetalheOcorrencia.tsx` exibe os dados completos e permite atualizar o status (*Aberta*, *Em análise*, *Resolvida*). Todos os estilos em `src/styles.css` consomem exclusivamente variáveis de `identidade/identidade.css`, validado por `npm run typecheck` (`0` erros), `npm run build` (`3.62s`) e `tools/ah identidade cores` (*"nenhuma cor escrita à mão: toda cor vem dos tokens"*).
- **Integração e fechamento:** o código foi integrado na `dev` (`2e15426`), o ticket `#1` recebeu os resultados dos testes, e a frente foi fechada com `tools/ah close --descartar-ignorados` (pois `dist/` e `node_modules/` estavam no worktree). O `tools/ah doctor` final fechou com **0 falha(s), 5 aviso(s)** (todos esperados para repositório privado gratuito e Windows nativo).

### 3.4. Testes manuais na prática
Ao testar o aplicativo diretamente no navegador, sem olhar o código, confirmei a parte final da hipótese: os testes automatizados (`8/8` no backend) passaram, mas o uso real revelou problemas visíveis de experiência e usabilidade:
- **Responsividade do PWA:** em telas menores, o layout apresentou problemas de responsividade.
- **Qualidade visual da interface:** a interface ficou razoável e funcional, mas não boa do ponto de vista de acabamento.
- **Busca por bairro sem botão de pesquisa:** o campo de filtro por bairro não possui um botão explícito de pesquisa, o que deixa o usuário perdido sem saber se precisa apertar Enter ou se a busca acontece sozinha.
- **Poucas categorias de problema:** ficaram poucas opções específicas antes de "Outros", limitando o detalhamento das ocorrências pelo morador.

---

## 4. O que aprendi

*(Esta é a seção mais longa do artigo, conforme pedido no roteiro.)*

### 4.1. O que eu delegaria ao agente
Delegar a criação da estrutura inicial, a configuração de tokens de identidade visual, a escrita de testes unitários/HTTP e a implementação de CRUDs e componentes React funcionou muito bem. Quando havia um contrato claro (spec + plano + testes), o agente produziu código limpo, tipado e aderente às regras de contraste e tokens sem precisar de correções manuais de cor.

### 4.2. O que eu NÃO delegaria
Não delegaria decisões de produto sem validação prévia, nem ações que dependem de credenciais pessoais ou interface gráfica do sistema operacional:
- **Autenticação e permissões:** o login no GitHub (`gh auth login`) precisa ser feito pelo humano.
- **Aprovação de escopo e arquitetura:** definir quem usa o app, se há login obrigatório e qual stack usar exige alinhamento humano antes de gerar código.
- **Conferência de onde o código está:** confiar apenas na resposta "foi enviado" sem entender em qual ramo (`main` vs `dev`) o código está gera confusão na hora de abrir o GitHub.

### 4.3. Onde me perdi e o que destravou
1. **Confusão entre `main` e `dev` no GitHub:** ao abrir o repositório no navegador, não vi os arquivos do MVP porque o GitHub exibe `main` por padrão, enquanto o Baia Harness trabalha sobre `dev`.
2. **Workspace ativo na IDE:** não sabia como definir a pasta criada (`bairro-melhor`) como workspace ativo no Antigravity; o agente explicou o caminho no menu (*File > Open Folder*), mas continuou trabalhando na pasta mesmo antes disso.
3. **Agente fora da lista oficial do harness:** como o Gemini não tem adaptador nativo no Baia Harness `v0.4.0`, fiquei em dúvida se precisava escrever um adaptador antes de programar. A leitura de `docs/agentes/README.md` mostrou que o harness funciona sem adaptador, bastando informar `AH_SESSAO`.
4. **Restrições de sandbox no Windows:** comandos como `winget`, `gh`, `npm install` e `git` em worktrees falharam na sandbox padrão (`EPERM` ou `Access is denied`) e precisaram rodar fora da sandbox.

---

## 5. Limites e recado

**Limites:** Este relato observa um único projeto, construído em uma única sequência de sessões com um único modelo (Gemini), em cenário inicial de MVP. Os testes automatizados (`8/8` no backend) cobrem a camada de dados e a API REST, mas não houve testes automatizados de interface (E2E) no navegador nem testes de uso real com moradores.

**Recado para quem vai começar no próximo semestre:**
1. Leia `README.md` e `docs/agents/metodo.md` do harness antes de sair pedindo código.
2. Lembre que o Baia Harness usa **`dev`** como ramo base — se não vir seus arquivos no GitHub, troque o ramo na interface do site.
3. Não pule a etapa de **especificação e plano**: ela evita que o agente tome decisões invisíveis no meio do código.

---

## 6. Declaração de uso de IA

Este trabalho utilizou o agente **Gemini** (via Antigravity) como apoio no desenvolvimento do sistema **Bairro Melhor**, na configuração do Baia Harness e na redação deste rascunho de artigo a partir dos registros reais da sessão (commits, saídas de terminal e arquivos do repositório). Todo o conteúdo, decisões de projeto e verificação final são de responsabilidade do autor, seguindo os princípios de transparência e ética da Sociedade Brasileira de Computação (SBC).

---

## Referências

Bernardi, E. F. F. (2026). *Baia Harness (agent-harness v0.4.0)* e *Trabalho final — Disciplina de Programação Agêntica*. IFSul, Câmpus Passo Fundo. Disponível em: https://github.com/elderbernardiifsul/agent-harness.
