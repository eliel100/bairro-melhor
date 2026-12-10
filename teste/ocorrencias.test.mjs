import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../server/db.mjs';
import {
  CATEGORIAS,
  STATUS_VALIDOS,
  criarOcorrencia,
  listarOcorrencias,
  atualizarStatusOcorrencia,
  ErroValidacao
} from '../server/ocorrencias.mjs';

describe('ocorrencias (SQLite)', () => {
  let db;

  beforeEach(() => {
    db = abrirBanco(':memory:');
  });

  it('cria uma ocorrência válida com status inicial aberta', () => {
    const criada = criarOcorrencia(db, {
      titulo: 'Poste apagado na esquina',
      descricao: 'Lâmpada queimada há 3 dias em frente ao número 120.',
      categoria: 'iluminacao',
      latitude: -28.2628,
      longitude: -52.4067,
      endereco: 'Av. Brasil, 120',
      bairro: 'Centro',
      autorNome: 'Eliel'
    });

    assert.equal(criada.id, 1);
    assert.equal(criada.titulo, 'Poste apagado na esquina');
    assert.equal(criada.categoria, 'iluminacao');
    assert.equal(criada.status, 'aberta');
    assert.equal(criada.bairro, 'Centro');
    assert.equal(criada.autorNome, 'Eliel');
    assert.ok(criada.criadoEm);
    assert.ok(criada.atualizadoEm);
  });

  it('recusa campos obrigatórios ausentes ou categoria/coordenadas inválidas', () => {
    assert.throws(
      () =>
        criarOcorrencia(db, {
          titulo: '   ',
          descricao: 'Sem título',
          categoria: 'buraco',
          latitude: -28.26,
          longitude: -52.4
        }),
      ErroValidacao
    );

    assert.throws(
      () =>
        criarOcorrencia(db, {
          titulo: 'Buraco fundo',
          descricao: 'Perigo para motos',
          categoria: 'categoria_inexistente',
          latitude: -28.26,
          longitude: -52.4
        }),
      ErroValidacao
    );

    assert.throws(
      () =>
        criarOcorrencia(db, {
          titulo: 'Fio solto',
          descricao: 'Fio caído na calçada',
          categoria: 'fio_caido',
          latitude: 120,
          longitude: -52.4
        }),
      ErroValidacao
    );
  });

  it('lista ocorrências da mais recente para a mais antiga e filtra por categoria, status e bairro', () => {
    criarOcorrencia(db, {
      titulo: 'Buraco na rua',
      descricao: 'Asfalto cedendo',
      categoria: 'buraco',
      latitude: -28.26,
      longitude: -52.4,
      bairro: 'Boqueirão'
    });
    const segunda = criarOcorrencia(db, {
      titulo: 'Bueiro sem tampa',
      descricao: 'Risco de queda',
      categoria: 'bueiro_aberto',
      latitude: -28.27,
      longitude: -52.41,
      bairro: 'Centro'
    });

    atualizarStatusOcorrencia(db, segunda.id, 'em_analise');

    const todas = listarOcorrencias(db);
    assert.equal(todas.length, 2);
    assert.equal(todas[0].id, 2);

    const porCategoria = listarOcorrencias(db, { categoria: 'buraco' });
    assert.equal(porCategoria.length, 1);
    assert.equal(porCategoria[0].titulo, 'Buraco na rua');

    const porStatus = listarOcorrencias(db, { status: 'em_analise' });
    assert.equal(porStatus.length, 1);
    assert.equal(porStatus[0].id, 2);

    const porBairro = listarOcorrencias(db, { bairro: 'boqueir' });
    assert.equal(porBairro.length, 1);
    assert.equal(porBairro[0].bairro, 'Boqueirão');
  });

  it('atualiza o status e retorna null para id inexistente', () => {
    const criada = criarOcorrencia(db, {
      titulo: 'Placa caída',
      descricao: 'Placa de pare no chão',
      categoria: 'sinalizacao',
      latitude: -28.26,
      longitude: -52.4
    });

    const atualizada = atualizarStatusOcorrencia(db, criada.id, 'resolvida');
    assert.equal(atualizada.status, 'resolvida');

    const inexistente = atualizarStatusOcorrencia(db, 999, 'resolvida');
    assert.equal(inexistente, null);

    assert.throws(
      () => atualizarStatusOcorrencia(db, criada.id, 'invalido'),
      ErroValidacao
    );
  });

  it('expõe categorias e status esperados', () => {
    assert.deepEqual(CATEGORIAS, [
      'iluminacao',
      'sinalizacao',
      'buraco',
      'fio_caido',
      'bueiro_aberto',
      'outros'
    ]);
    assert.deepEqual(STATUS_VALIDOS, ['aberta', 'em_analise', 'resolvida']);
  });
});
