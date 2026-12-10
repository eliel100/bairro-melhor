import type { NovaOcorrenciaInput, Ocorrencia, StatusOcorrencia } from './types';

export interface FiltrosOcorrencia {
  categoria?: string;
  status?: string;
  bairro?: string;
}

export async function buscarOcorrencias(filtros: FiltrosOcorrencia = {}): Promise<Ocorrencia[]> {
  const params = new URLSearchParams();
  if (filtros.categoria) params.set('categoria', filtros.categoria);
  if (filtros.status) params.set('status', filtros.status);
  if (filtros.bairro) params.set('bairro', filtros.bairro);

  const query = params.toString();
  const res = await fetch(`/api/ocorrencias${query ? `?${query}` : ''}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.erro || 'Não foi possível carregar as ocorrências.');
  }
  return res.json();
}

export async function criarOcorrenciaApi(dados: NovaOcorrenciaInput): Promise<Ocorrencia> {
  const res = await fetch('/api/ocorrencias', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(dados)
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.erro || 'Não foi possível registrar a ocorrência.');
  }
  return res.json();
}

export async function atualizarStatusApi(
  id: number,
  status: StatusOcorrencia
): Promise<Ocorrencia> {
  const res = await fetch(`/api/ocorrencias/${id}/status`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ status })
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.erro || 'Não foi possível atualizar o status.');
  }
  return res.json();
}
