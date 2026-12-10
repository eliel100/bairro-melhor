import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBanco } from '../server/db.mjs';
import { criarServidor } from '../server/app.mjs';

describe('API REST (/api)', () => {
  let db;
  let server;
  let baseUrl;

  beforeEach(async () => {
    db = abrirBanco(':memory:');
    server = criarServidor(db);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const endereco = server.address();
    baseUrl = `http://127.0.0.1:${endereco.port}`;
  });

  afterEach(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('responde ok em GET /api/health', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { ok: true });
  });

  it('cria, lista, filtra e atualiza status de ocorrências via HTTP', async () => {
    const criarRes = await fetch(`${baseUrl}/api/ocorrencias`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        titulo: 'Bueiro entupido',
        descricao: 'Água acumulando na esquina quando chove.',
        categoria: 'bueiro_aberto',
        latitude: -28.261,
        longitude: -52.408,
        bairro: 'Vila Rodrigues'
      })
    });

    assert.equal(criarRes.status, 201);
    const criada = await criarRes.json();
    assert.equal(criada.status, 'aberta');
    assert.equal(criada.bairro, 'Vila Rodrigues');

    const listarRes = await fetch(`${baseUrl}/api/ocorrencias?categoria=bueiro_aberto`);
    assert.equal(listarRes.status, 200);
    const lista = await listarRes.json();
    assert.equal(lista.length, 1);

    const patchRes = await fetch(`${baseUrl}/api/ocorrencias/${criada.id}/status`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'em_analise' })
    });
    assert.equal(patchRes.status, 200);
    const atualizada = await patchRes.json();
    assert.equal(atualizada.status, 'em_analise');
  });

  it('retorna 400 para JSON inválido ou dados incompletos e 404 para ID ausente', async () => {
    const invalida = await fetch(`${baseUrl}/api/ocorrencias`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ titulo: '' })
    });
    assert.equal(invalida.status, 400);

    const naoEncontrada = await fetch(`${baseUrl}/api/ocorrencias/999/status`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'resolvida' })
    });
    assert.equal(naoEncontrada.status, 404);
  });
});
