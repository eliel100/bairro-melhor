import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const ESQUEMA_SQL = `
CREATE TABLE IF NOT EXISTS ocorrencias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  categoria TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'aberta',
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  endereco TEXT,
  bairro TEXT,
  autor_nome TEXT,
  autor_contato TEXT,
  foto_data_url TEXT,
  criado_em TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
`;

/**
 * Abre a conexão SQLite e garante a criação da tabela de ocorrências.
 * @param {string} [caminhoArquivo=':memory:'] Caminho do arquivo SQLite ou ':memory:'.
 * @returns {DatabaseSync} Instância aberta do banco.
 */
export function abrirBanco(caminhoArquivo = ':memory:') {
  if (caminhoArquivo !== ':memory:') {
    mkdirSync(dirname(caminhoArquivo), { recursive: true });
  }
  const db = new DatabaseSync(caminhoArquivo);
  db.exec(ESQUEMA_SQL);
  return db;
}
