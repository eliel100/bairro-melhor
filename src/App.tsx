import { useCallback, useEffect, useState } from 'react';
import {
  atualizarStatusApi,
  buscarOcorrencias,
  criarOcorrenciaApi
} from './api';
import { DetalheOcorrencia } from './components/DetalheOcorrencia';
import { FormularioOcorrencia } from './components/FormularioOcorrencia';
import { MapaOcorrencias } from './components/MapaOcorrencias';
import {
  CATEGORIAS_META,
  STATUS_META,
  type Categoria,
  type NovaOcorrenciaInput,
  type Ocorrencia,
  type StatusOcorrencia
} from './types';

const CATEGORIAS = Object.keys(CATEGORIAS_META) as Categoria[];

export function App() {
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const [filtroBairro, setFiltroBairro] = useState('');

  const [abaMobile, setAbaMobile] = useState<'mapa' | 'lista'>('mapa');
  const [criando, setCriando] = useState(false);
  const [pontoNovo, setPontoNovo] = useState<{ lat: number; lng: number } | null>(null);
  const [selecionada, setSelecionada] = useState<Ocorrencia | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const dados = await buscarOcorrencias({
        categoria: filtroCategoria || undefined,
        status: filtroStatus || undefined,
        bairro: filtroBairro || undefined
      });
      setOcorrencias(dados);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar ocorrências.');
    } finally {
      setCarregando(false);
    }
  }, [filtroCategoria, filtroStatus, filtroBairro]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  function iniciarNova() {
    setSelecionada(null);
    setPontoNovo(null);
    setCriando(true);
    setAbaMobile('mapa');
  }

  async function registrarNova(dados: NovaOcorrenciaInput) {
    const criada = await criarOcorrenciaApi(dados);
    setCriando(false);
    setPontoNovo(null);
    setSelecionada(criada);
    await carregar();
  }

  async function atualizarStatus(id: number, status: StatusOcorrencia) {
    const atualizada = await atualizarStatusApi(id, status);
    setSelecionada(atualizada);
    setOcorrencias((prev) => prev.map((o) => (o.id === id ? atualizada : o)));
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="marca-bloco">
          <img
            src="/identidade/marca/simbolo.svg"
            alt="Símbolo Bairro Melhor"
            className="marca-simbolo"
          />
          <div>
            <h1 className="marca-titulo">Bairro Melhor</h1>
            <p className="marca-subtitulo">Melhorias e ocorrências nos bairros</p>
          </div>
        </div>

        <button type="button" className="btn-primario" onClick={iniciarNova}>
          + Nova ocorrência
        </button>
      </header>

      <section className="barra-filtros" aria-label="Filtros de ocorrências">
        <select
          aria-label="Filtrar por categoria"
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
        >
          <option value="">Todas as categorias</option>
          {CATEGORIAS.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORIAS_META[cat].icone} {CATEGORIAS_META[cat].label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por status"
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value)}
        >
          <option value="">Todos os status</option>
          <option value="aberta">Aberta</option>
          <option value="em_analise">Em análise</option>
          <option value="resolvida">Resolvida</option>
        </select>

        <input
          type="search"
          aria-label="Buscar por bairro"
          placeholder="Filtrar por bairro..."
          value={filtroBairro}
          onChange={(e) => setFiltroBairro(e.target.value)}
        />

        <div className="abas-mobile">
          <button
            type="button"
            className={`btn-aba ${abaMobile === 'mapa' ? 'ativo' : ''}`}
            onClick={() => setAbaMobile('mapa')}
          >
            Mapa
          </button>
          <button
            type="button"
            className={`btn-aba ${abaMobile === 'lista' ? 'ativo' : ''}`}
            onClick={() => setAbaMobile('lista')}
          >
            Lista ({ocorrencias.length})
          </button>
        </div>
      </section>

      {erro && <div className="alerta-erro barra-erro">{erro}</div>}

      <main className="conteudo-principal">
        <section
          className={`coluna-mapa ${abaMobile === 'mapa' ? 'visivel-mobile' : 'oculto-mobile'}`}
        >
          <MapaOcorrencias
            ocorrencias={ocorrencias}
            selecionadaId={selecionada?.id ?? null}
            onSelecionar={(item) => {
              setCriando(false);
              setSelecionada(item);
            }}
            pontoNovo={pontoNovo}
            modoMarcacao={criando}
            onMarcarPonto={(lat, lng) => setPontoNovo({ lat, lng })}
          />
        </section>

        <aside
          className={`coluna-lateral ${
            abaMobile === 'lista' || criando || selecionada ? 'visivel-mobile' : 'oculto-mobile'
          }`}
        >
          {criando ? (
            <FormularioOcorrencia
              ponto={pontoNovo}
              onDefinirPonto={(lat, lng) => setPontoNovo({ lat, lng })}
              onCancelar={() => {
                setCriando(false);
                setPontoNovo(null);
              }}
              onEnviar={registrarNova}
            />
          ) : selecionada ? (
            <DetalheOcorrencia
              ocorrencia={selecionada}
              onFechar={() => setSelecionada(null)}
              onAtualizarStatus={atualizarStatus}
            />
          ) : (
            <div className="lista-ocorrencias">
              <div className="lista-topo">
                <h2>Ocorrências ({ocorrencias.length})</h2>
              </div>

              {carregando ? (
                <p className="texto-ajuda">Carregando ocorrências...</p>
              ) : ocorrencias.length === 0 ? (
                <div className="estado-vazio">
                  <p>Nenhuma ocorrência encontrada com os filtros atuais.</p>
                  <button type="button" className="btn-primario" onClick={iniciarNova}>
                    Registrar primeira ocorrência
                  </button>
                </div>
              ) : (
                <ul className="cards-lista">
                  {ocorrencias.map((item) => {
                    const metaCat = CATEGORIAS_META[item.categoria];
                    const metaStatus = STATUS_META[item.status];
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="card-ocorrencia"
                          onClick={() => setSelecionada(item)}
                        >
                          <div className="card-cabecalho">
                            <span className="card-categoria">
                              {metaCat.icone} {metaCat.label}
                            </span>
                            <span className={`selo-status ${metaStatus.classe}`}>
                              {metaStatus.label}
                            </span>
                          </div>
                          <strong className="card-titulo">{item.titulo}</strong>
                          <span className="card-meta">
                            {item.bairro || 'Bairro não informado'}
                            {item.endereco ? ` • ${item.endereco}` : ''}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
