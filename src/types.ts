export type Categoria =
  | 'iluminacao'
  | 'sinalizacao'
  | 'buraco'
  | 'fio_caido'
  | 'bueiro_aberto'
  | 'outros';

export type StatusOcorrencia = 'aberta' | 'em_analise' | 'resolvida';

export interface Ocorrencia {
  id: number;
  titulo: string;
  descricao: string;
  categoria: Categoria;
  status: StatusOcorrencia;
  latitude: number;
  longitude: number;
  endereco: string | null;
  bairro: string | null;
  autorNome: string | null;
  autorContato: string | null;
  fotoDataUrl: string | null;
  criadoEm: string;
  atualizadoEm: string;
}

export interface NovaOcorrenciaInput {
  titulo: string;
  descricao: string;
  categoria: Categoria;
  latitude: number;
  longitude: number;
  endereco?: string;
  bairro?: string;
  autorNome?: string;
  autorContato?: string;
  fotoDataUrl?: string;
}

export const CATEGORIAS_META: Record<Categoria, { label: string; icone: string }> = {
  iluminacao: { label: 'Iluminação', icone: '💡' },
  sinalizacao: { label: 'Sinalização', icone: '🚦' },
  buraco: { label: 'Buracos', icone: '🕳️' },
  fio_caido: { label: 'Fios caídos', icone: '⚡' },
  bueiro_aberto: { label: 'Bueiro aberto', icone: '🕳️' },
  outros: { label: 'Outros', icone: '📌' }
};

export const STATUS_META: Record<StatusOcorrencia, { label: string; classe: string }> = {
  aberta: { label: 'Aberta', classe: 'status-aberta' },
  em_analise: { label: 'Em análise', classe: 'status-analise' },
  resolvida: { label: 'Resolvida', classe: 'status-resolvida' }
};
