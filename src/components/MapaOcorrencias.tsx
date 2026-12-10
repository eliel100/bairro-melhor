import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { CATEGORIAS_META, STATUS_META, type Ocorrencia, type StatusOcorrencia } from '../types';

interface MapaOcorrenciasProps {
  ocorrencias: Ocorrencia[];
  selecionadaId: number | null;
  onSelecionar: (ocorrencia: Ocorrencia) => void;
  pontoNovo: { lat: number; lng: number } | null;
  modoMarcacao: boolean;
  onMarcarPonto: (lat: number, lng: number) => void;
}

const CENTRO_PADRAO: [number, number] = [-28.2628, -52.4067];

function lerCorToken(nomeVar: string, fallbackVar: string): string {
  const estilos = getComputedStyle(document.documentElement);
  const valor = estilos.getPropertyValue(nomeVar).trim();
  if (valor) return valor;
  return estilos.getPropertyValue(fallbackVar).trim() || 'currentColor';
}

function corPorStatus(status: StatusOcorrencia): string {
  if (status === 'resolvida') return lerCorToken('--cor-verde-600', '--acao-primaria-fundo');
  if (status === 'em_analise') return lerCorToken('--cor-amarelo-500', '--acao-primaria-fundo');
  return lerCorToken('--cor-vermelho-500', '--acao-destaque-fundo');
}

export function MapaOcorrencias({
  ocorrencias,
  selecionadaId,
  onSelecionar,
  pontoNovo,
  modoMarcacao,
  onMarcarPonto
}: MapaOcorrenciasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapaRef = useRef<L.Map | null>(null);
  const camadaMarcadoresRef = useRef<L.LayerGroup | null>(null);
  const camadaPontoNovoRef = useRef<L.LayerGroup | null>(null);
  const modoMarcacaoRef = useRef(modoMarcacao);
  const onMarcarPontoRef = useRef(onMarcarPonto);

  modoMarcacaoRef.current = modoMarcacao;
  onMarcarPontoRef.current = onMarcarPonto;

  useEffect(() => {
    if (!containerRef.current || mapaRef.current) return;

    const mapa = L.map(containerRef.current, {
      center: CENTRO_PADRAO,
      zoom: 14
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(mapa);

    const camadaMarcadores = L.layerGroup().addTo(mapa);
    const camadaPontoNovo = L.layerGroup().addTo(mapa);

    mapa.on('click', (evento: L.LeafletMouseEvent) => {
      if (modoMarcacaoRef.current) {
        onMarcarPontoRef.current(evento.latlng.lat, evento.latlng.lng);
      }
    });

    mapaRef.current = mapa;
    camadaMarcadoresRef.current = camadaMarcadores;
    camadaPontoNovoRef.current = camadaPontoNovo;

    return () => {
      mapa.remove();
      mapaRef.current = null;
      camadaMarcadoresRef.current = null;
      camadaPontoNovoRef.current = null;
    };
  }, []);

  useEffect(() => {
    const mapa = mapaRef.current;
    const camada = camadaMarcadoresRef.current;
    if (!mapa || !camada) return;

    camada.clearLayers();
    const corBorda = lerCorToken('--cor-branco', '--fundo-elevado');

    for (const item of ocorrencias) {
      const cor = corPorStatus(item.status);
      const selecionado = item.id === selecionadaId;
      const marcador = L.circleMarker([item.latitude, item.longitude], {
        radius: selecionado ? 11 : 8,
        color: corBorda,
        weight: selecionado ? 3 : 2,
        fillColor: cor,
        fillOpacity: 0.92
      });

      const metaCat = CATEGORIAS_META[item.categoria];
      const metaStatus = STATUS_META[item.status];

      marcador.bindTooltip(
        `${metaCat.icone} ${item.titulo} (${metaStatus.label})`,
        { direction: 'top' }
      );
      marcador.on('click', () => onSelecionar(item));
      marcador.addTo(camada);
    }
  }, [ocorrencias, selecionadaId, onSelecionar]);

  useEffect(() => {
    const mapa = mapaRef.current;
    const camada = camadaPontoNovoRef.current;
    if (!mapa || !camada) return;

    camada.clearLayers();
    if (!pontoNovo) return;

    const corPrimaria = lerCorToken('--acao-primaria-fundo', '--cor-azul-700');
    const corBorda = lerCorToken('--cor-branco', '--fundo-elevado');

    L.circleMarker([pontoNovo.lat, pontoNovo.lng], {
      radius: 10,
      color: corBorda,
      weight: 3,
      fillColor: corPrimaria,
      fillOpacity: 1
    })
      .bindTooltip('Local da nova ocorrência', { permanent: true, direction: 'top' })
      .addTo(camada);

    mapa.panTo([pontoNovo.lat, pontoNovo.lng]);
  }, [pontoNovo]);

  useEffect(() => {
    const selecionado = ocorrencias.find((o) => o.id === selecionadaId);
    if (selecionado && mapaRef.current) {
      mapaRef.current.panTo([selecionado.latitude, selecionado.longitude]);
    }
  }, [selecionadaId, ocorrencias]);

  return (
    <div className={`mapa-wrapper ${modoMarcacao ? 'mapa-modo-marcacao' : ''}`}>
      <div ref={containerRef} className="mapa-canvas" aria-label="Mapa de ocorrências do bairro" />
      {modoMarcacao && (
        <div className="mapa-aviso-flutuante">
          Toque ou clique no mapa para marcar o local exato do problema
        </div>
      )}
    </div>
  );
}
