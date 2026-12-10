import { join } from 'node:path';
import { abrirBanco } from './db.mjs';
import { criarServidor } from './app.mjs';

const porta = Number(process.env.PORT || 3001);
const caminhoBanco = process.env.DB_PATH || join(process.cwd(), 'data', 'bairro-melhor.db');
const distDir = join(process.cwd(), 'dist');

const db = abrirBanco(caminhoBanco);
const server = criarServidor(db, { distDir });

server.listen(porta, '127.0.0.1', () => {
  console.log(`API Bairro Melhor ouvindo em http://127.0.0.1:${porta}`);
});
