import { useState, type ChangeEvent, type FormEvent } from 'react';
import { CATEGORIAS_META, type Categoria, type NovaOcorrenciaInput } from '../types';

interface FormularioOcorrenciaProps {
  ponto: { lat: number; lng: number } | null;
  onDefinirPonto: (lat: number, lng: number) => void;
  onCancelar: () => void;
  onEnviar: (dados: NovaOcorrenciaInput) => Promise<void>;
}

const CATEGORIAS = Object.keys(CATEGORIAS_META) as Categoria[];

export function FormularioOcorrencia({
  ponto,
  onDefinirPonto,
  onCancelar,
  onEnviar
}: FormularioOcorrenciaProps) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState<Categoria>('iluminacao');
  const [endereco, setEndereco] = useState('');
  const [bairro, setBairro] = useState('');
  const [autorNome, setAutorNome] = useState('');
  const [autorContato, setAutorContato] = useState('');
  const [fotoDataUrl, setFotoDataUrl] = useState<string | undefined>(undefined);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [buscandoGps, setBuscandoGps] = useState(false);

  function usarGps() {
    if (!navigator.geolocation) {
      setErro('Seu navegador não suporta geolocalização. Clique direto no mapa.');
      return;
    }
    setErro(null);
    setBuscandoGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onDefinirPonto(pos.coords.latitude, pos.coords.longitude);
        setBuscandoGps(false);
      },
      () => {
        setErro('Não foi possível obter o GPS. Marque o ponto clicando no mapa.');
        setBuscandoGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function aoSelecionarFoto(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) {
      setFotoDataUrl(undefined);
      return;
    }
    if (arquivo.size > 1_500_000) {
      setErro('Escolha uma imagem menor que 1,5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(arquivo);
  }

  async function aoEnviar(e: FormEvent) {
    e.preventDefault();
    if (!ponto) {
      setErro('Marque a localização no mapa ou clique em "Usar minha localização".');
      return;
    }
    setErro(null);
    setEnviando(true);
    try {
      await onEnviar({
        titulo,
        descricao,
        categoria,
        latitude: ponto.lat,
        longitude: ponto.lng,
        endereco: endereco || undefined,
        bairro: bairro || undefined,
        autorNome: autorNome || undefined,
        autorContato: autorContato || undefined,
        fotoDataUrl
      });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao enviar ocorrência.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="painel-form" onSubmit={aoEnviar}>
      <div className="painel-topo">
        <h2>Nova ocorrência</h2>
        <button type="button" className="btn-secundario" onClick={onCancelar}>
          Fechar
        </button>
      </div>

      <div className="campo-grupo">
        <label>Localização no mapa *</label>
        <div className="linha-gps">
          <button
            type="button"
            className="btn-secundario"
            onClick={usarGps}
            disabled={buscandoGps}
          >
            {buscandoGps ? 'Buscando GPS...' : 'Usar minha localização'}
          </button>
          <span className="texto-ajuda">
            {ponto
              ? `Ponto: ${ponto.lat.toFixed(5)}, ${ponto.lng.toFixed(5)}`
              : 'Ou clique no mapa ao lado'}
          </span>
        </div>
      </div>

      <div className="campo-grupo">
        <label>Categoria *</label>
        <div className="grade-categorias">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip-categoria ${categoria === cat ? 'ativo' : ''}`}
              onClick={() => setCategoria(cat)}
            >
              <span>{CATEGORIAS_META[cat].icone}</span>
              <span>{CATEGORIAS_META[cat].label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="campo-grupo">
        <label htmlFor="titulo">Título *</label>
        <input
          id="titulo"
          type="text"
          required
          placeholder="Ex.: Poste sem luz na esquina"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />
      </div>

      <div className="campo-grupo">
        <label htmlFor="descricao">Descrição *</label>
        <textarea
          id="descricao"
          rows={3}
          required
          placeholder="Descreva o problema ou sugestão de melhoria..."
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />
      </div>

      <div className="grade-dupla">
        <div className="campo-grupo">
          <label htmlFor="bairro">Bairro</label>
          <input
            id="bairro"
            type="text"
            placeholder="Ex.: Centro"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
          />
        </div>
        <div className="campo-grupo">
          <label htmlFor="endereco">Endereço / Referência</label>
          <input
            id="endereco"
            type="text"
            placeholder="Ex.: Rua XV, em frente ao nº 200"
            value={endereco}
            onChange={(e) => setEndereco(e.target.value)}
          />
        </div>
      </div>

      <div className="campo-grupo">
        <label htmlFor="foto">Foto (opcional)</label>
        <input id="foto" type="file" accept="image/*" onChange={aoSelecionarFoto} />
        {fotoDataUrl && (
          <img src={fotoDataUrl} alt="Pré-visualização da ocorrência" className="preview-foto" />
        )}
      </div>

      <div className="grade-dupla">
        <div className="campo-grupo">
          <label htmlFor="autorNome">Seu nome (opcional)</label>
          <input
            id="autorNome"
            type="text"
            placeholder="Como podemos te chamar?"
            value={autorNome}
            onChange={(e) => setAutorNome(e.target.value)}
          />
        </div>
        <div className="campo-grupo">
          <label htmlFor="autorContato">Contato (opcional)</label>
          <input
            id="autorContato"
            type="text"
            placeholder="WhatsApp ou e-mail"
            value={autorContato}
            onChange={(e) => setAutorContato(e.target.value)}
          />
        </div>
      </div>

      {erro && <p className="alerta-erro">{erro}</p>}

      <button type="submit" className="btn-primario" disabled={enviando}>
        {enviando ? 'Enviando...' : 'Registrar ocorrência'}
      </button>
    </form>
  );
}
