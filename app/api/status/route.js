import os from 'node:os';
import { getPool } from '../../../lib/db.js';
import pkg from '../../../package.json';

// GET /api/status → wat draait er, en waar? Handig om een nieuwe deploy te laten zien.
export async function GET() {
  const status = {
    versie: pkg.version,
    server: os.hostname(),
    node: process.version,
    db: 'ok',
  };

  try {
    // Controleert meteen of de tabel bestaat (schema.sql geïmporteerd?)
    await getPool().query('SELECT 1 FROM scores LIMIT 1');
  } catch (fout) {
    status.db = 'fout';
    status.melding = fout.code || fout.message;
  }

  return Response.json(status);
}
