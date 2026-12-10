import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import {
  ErroValidacao,
  atualizarStatusOcorrencia,
  criarOcorrencia,
  listarOcorrencias
} from './ocorrencias.mjs';

const LIMITE_CORPO_BYTES = 3_000_000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function enviarJson(res, status, dados) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(dados));
}

async function lerJson(req) {
  const pedacos = [];
  let total = 0;

  for await (const chunk of req) {
    total += chunk.length;
    if (total > LIMITE_CORPO_BYTES) {
      const err = new Error('Corpo da requisição excede o limite permitido.');
      err.status = 413;
      throw err;
    }
    pedacos.push(chunk);
  }

  const texto = Buffer.concat(pedacos).toString('utf8');
  if (!texto.trim()) {
    return {};
  }
  try {
    return JSON.parse(texto);
  } catch {
    throw new ErroValidacao('JSON inválido.');
  }
}

function tentarServirEstatico(res, distDir, pathname) {
  if (!distDir || !existsSync(distDir)) return false;

  const limpo = pathname === '/' ? '/index.html' : pathname;
  const caminhoResolvido = resolve(distDir, `.${limpo}`);
  if (!caminhoResolvido.startsWith(resolve(distDir))) {
    return false;
  }

  const alvo = existsSync(caminhoResolvido)
    ? caminhoResolvido
    : join(distDir, 'index.html');

  if (!existsSync(alvo)) return false;

  const ext = extname(alvo);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, { 'content-type': contentType });
  res.end(readFileSync(alvo));
  return true;
}

/**
 * Cria o servidor HTTP da API e dos arquivos estáticos (quando compilados).
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {{ distDir?: string }} [opcoes]
 */
export function criarServidor(db, opcoes = {}) {
  const { distDir } = opcoes;

  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const { pathname, searchParams } = url;

      if (req.method === 'GET' && pathname === '/api/health') {
        return enviarJson(res, 200, { ok: true });
      }

      if (req.method === 'GET' && pathname === '/api/ocorrencias') {
        const lista = listarOcorrencias(db, {
          categoria: searchParams.get('categoria') || undefined,
          status: searchParams.get('status') || undefined,
          bairro: searchParams.get('bairro') || undefined
        });
        return enviarJson(res, 200, lista);
      }

      if (req.method === 'POST' && pathname === '/api/ocorrencias') {
        const corpo = await lerJson(req);
        const criada = criarOcorrencia(db, corpo);
        return enviarJson(res, 201, criada);
      }

      const matchPatch = pathname.match(/^\/api\/ocorrencias\/(\d+)\/status$/);
      if (req.method === 'PATCH' && matchPatch) {
        const id = Number(matchPatch[1]);
        const corpo = await lerJson(req);
        const atualizada = atualizarStatusOcorrencia(db, id, corpo.status);
        if (!atualizada) {
          return enviarJson(res, 404, { erro: 'Ocorrência não encontrada.' });
        }
        return enviarJson(res, 200, atualizada);
      }

      if (req.method === 'GET' && !pathname.startsWith('/api/')) {
        if (tentarServirEstatico(res, distDir, pathname)) {
          return;
        }
      }

      return enviarJson(res, 404, { erro: 'Rota não encontrada.' });
    } catch (erro) {
      const status = erro?.status || 500;
      const mensagem =
        status >= 500 ? 'Erro interno do servidor.' : erro.message;
      return enviarJson(res, status, { erro: mensagem });
    }
  });
}
