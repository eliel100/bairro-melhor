export const CATEGORIAS = [
  'iluminacao',
  'sinalizacao',
  'buraco',
  'fio_caido',
  'bueiro_aberto',
  'outros'
];

export const STATUS_VALIDOS = ['aberta', 'em_analise', 'resolvida'];

const TAMANHO_MAX_FOTO = 2_000_000;

/**
 * Erro de validação de entrada da camada de ocorrências.
 */
export class ErroValidacao extends Error {
  /**
   * @param {string} mensagem Motivo da falha de validação.
   */
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroValidacao';
    this.status = 400;
  }
}

function textoObrigatorio(valor, nomeCampo) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw new ErroValidacao(`Campo "${nomeCampo}" é obrigatório.`);
  }
  return valor.trim();
}

function textoOpcional(valor) {
  if (valor === undefined || valor === null) return null;
  if (typeof valor !== 'string') {
    throw new ErroValidacao('Campos de texto opcionais devem ser strings.');
  }
  const limpo = valor.trim();
  return limpo || null;
}

function validarCoordenada(valor, min, max, nomeCampo) {
  if (typeof valor !== 'number' || Number.isNaN(valor) || valor < min || valor > max) {
    throw new ErroValidacao(`Campo "${nomeCampo}" deve estar entre ${min} e ${max}.`);
  }
  return valor;
}

function validarFoto(fotoDataUrl) {
  if (fotoDataUrl === undefined || fotoDataUrl === null || fotoDataUrl === '') return null;
  if (typeof fotoDataUrl !== 'string' || !fotoDataUrl.startsWith('data:image/')) {
    throw new ErroValidacao('A foto deve ser uma imagem válida em formato data URL.');
  }
  if (fotoDataUrl.length > TAMANHO_MAX_FOTO) {
    throw new ErroValidacao('A foto excede o limite de tamanho permitido.');
  }
  return fotoDataUrl;
}

function mapearLinha(linha) {
  if (!linha) return null;
  return {
    id: linha.id,
    titulo: linha.titulo,
    descricao: linha.descricao,
    categoria: linha.categoria,
    status: linha.status,
    latitude: linha.latitude,
    longitude: linha.longitude,
    endereco: linha.endereco ?? null,
    bairro: linha.bairro ?? null,
    autorNome: linha.autor_nome ?? null,
    autorContato: linha.autor_contato ?? null,
    fotoDataUrl: linha.foto_data_url ?? null,
    criadoEm: linha.criado_em,
    atualizadoEm: linha.atualizado_em
  };
}

/**
 * Cria uma nova ocorrência no banco com status inicial 'aberta'.
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {Record<string, unknown>} entrada
 */
export function criarOcorrencia(db, entrada) {
  if (!entrada || typeof entrada !== 'object') {
    throw new ErroValidacao('Corpo da requisição inválido.');
  }

  const titulo = textoObrigatorio(entrada.titulo, 'titulo');
  const descricao = textoObrigatorio(entrada.descricao, 'descricao');

  if (typeof entrada.categoria !== 'string' || !CATEGORIAS.includes(entrada.categoria)) {
    throw new ErroValidacao('Categoria inválida.');
  }

  const latitude = validarCoordenada(entrada.latitude, -90, 90, 'latitude');
  const longitude = validarCoordenada(entrada.longitude, -180, 180, 'longitude');
  const endereco = textoOpcional(entrada.endereco);
  const bairro = textoOpcional(entrada.bairro);
  const autorNome = textoOpcional(entrada.autorNome);
  const autorContato = textoOpcional(entrada.autorContato);
  const fotoDataUrl = validarFoto(entrada.fotoDataUrl);

  const agora = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO ocorrencias (
      titulo, descricao, categoria, status,
      latitude, longitude, endereco, bairro,
      autor_nome, autor_contato, foto_data_url,
      criado_em, atualizado_em
    ) VALUES (?, ?, ?, 'aberta', ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const resultado = stmt.run(
    titulo,
    descricao,
    entrada.categoria,
    latitude,
    longitude,
    endereco,
    bairro,
    autorNome,
    autorContato,
    fotoDataUrl,
    agora,
    agora
  );

  const linha = db
    .prepare('SELECT * FROM ocorrencias WHERE id = ?')
    .get(Number(resultado.lastInsertRowid));

  return mapearLinha(linha);
}

/**
 * Lista ocorrências da mais recente para a mais antiga, com filtros opcionais.
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {{ categoria?: string, status?: string, bairro?: string }} [filtros]
 */
export function listarOcorrencias(db, filtros = {}) {
  const condicoes = [];
  const params = [];

  if (filtros.categoria) {
    condicoes.push('categoria = ?');
    params.push(filtros.categoria);
  }
  if (filtros.status) {
    condicoes.push('status = ?');
    params.push(filtros.status);
  }
  if (filtros.bairro) {
    condicoes.push('LOWER(COALESCE(bairro, \'\')) LIKE ?');
    params.push(`%${filtros.bairro.trim().toLowerCase()}%`);
  }

  const where = condicoes.length > 0 ? `WHERE ${condicoes.join(' AND ')}` : '';
  const sql = `SELECT * FROM ocorrencias ${where} ORDER BY id DESC`;
  return db.prepare(sql).all(...params).map(mapearLinha);
}

/**
 * Atualiza o status de uma ocorrência existente.
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {number} id
 * @param {string} novoStatus
 */
export function atualizarStatusOcorrencia(db, id, novoStatus) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErroValidacao('ID de ocorrência inválido.');
  }
  if (typeof novoStatus !== 'string' || !STATUS_VALIDOS.includes(novoStatus)) {
    throw new ErroValidacao('Status inválido.');
  }

  const agora = new Date().toISOString();
  const resultado = db
    .prepare('UPDATE ocorrencias SET status = ?, atualizado_em = ? WHERE id = ?')
    .run(novoStatus, agora, id);

  if (resultado.changes === 0) {
    return null;
  }

  const linha = db.prepare('SELECT * FROM ocorrencias WHERE id = ?').get(id);
  return mapearLinha(linha);
}
