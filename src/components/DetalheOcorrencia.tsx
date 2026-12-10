import { useState } from 'react';
import {
  CATEGORIAS_META,
  STATUS_META,
  type Ocorrencia,
  type StatusOcorrencia
} from '../types';

interface DetalheOcorrenciaProps {
  ocorrencia: Ocorrencia;
  onFechar: () => void;
  onAtualizarStatus: (id: number, status: StatusOcorrencia) => Promise<void>;
}

const TODOS_STATUS: StatusOcorrencia[] = ['aberta', 'em_analise', 'resolvida'];

export function DetalheOcorrencia({
  ocorrencia,
  onFechar,
  onAtualizarStatus
}: DetalheOcorrenciaProps) {
  const [salvando, setSalvando] = useState(false);

  async function mudarStatus(novoStatus: StatusOcorrencia) {
    if (novoStatus === ocorrencia.status) return;
    setSalvando(true);
    try {
      await onAtualizarStatus(ocorrencia.id, novoStatus);
    } finally {
      setSalvando(false);
    }
  }

  const metaCat = CATEGORIAS_META[ocorrencia.categoria];
  const metaStatus = STATUS_META[ocorrencia.status];

  return (
    <div className="painel-detalhe">
      <div className="painel-topo">
        <span className={`selo-status ${metaStatus.classe}`}>{metaStatus.label}</span>
        <button type="button" className="btn-secundario" onClick={onFechar}>
          Fechar
        </button>
      </div>

      <h2 className="detalhe-titulo">
        {metaCat.icone} {ocorrencia.titulo}
      </h2>

      <p className="detalhe-meta">
        <strong>Categoria:</strong> {metaCat.label}
        {ocorrencia.bairro ? ` • Bairro: ${ocorrencia.bairro}` : ''}
      </p>

      {ocorrencia.endereco && (
        <p className="detalhe-meta">
          <strong>Referência:</strong> {ocorrencia.endereco}
        </p>
      )}

      <p className="detalhe-descricao">{ocorrencia.descricao}</p>

      {ocorrencia.fotoDataUrl && (
        <img
          src={ocorrencia.fotoDataUrl}
          alt={ocorrencia.titulo}
          className="detalhe-foto"
        />
      )}

      <p className="detalhe-meta">
        <strong>Coordenadas:</strong> {ocorrencia.latitude.toFixed(5)},{' '}
        {ocorrencia.longitude.toFixed(5)}
      </p>

      {ocorrencia.autorNome && (
        <p className="detalhe-meta">
          <strong>Registrado por:</strong> {ocorrencia.autorNome}
          {ocorrencia.autorContato ? ` (${ocorrencia.autorContato})` : ''}
        </p>
      )}

      <div className="campo-grupo">
        <label>Atualizar status</label>
        <div className="linha-status">
          {TODOS_STATUS.map((st) => (
            <button
              key={st}
              type="button"
              disabled={salvando}
              className={`btn-status ${ocorrencia.status === st ? 'ativo' : ''}`}
              onClick={() => mudarStatus(st)}
            >
              {STATUS_META[st].label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
