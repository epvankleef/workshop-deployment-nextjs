// Eén gedeelde verbindingspool met MySQL.
// De gegevens komen uit omgevingsvariabelen (lokaal: .env.local, op Plesk: het Node.js-paneel).
import mysql from 'mysql2/promise';

const LOKAAL = ['localhost', '127.0.0.1', '::1'];

export function getPool() {
  // Bewaar de pool op globalThis, zodat hot-reload in development geen nieuwe pools blijft maken.
  if (!globalThis.mysqlPool) {
    const host = process.env.DB_HOST || 'localhost';
    globalThis.mysqlPool = mysql.createPool({
      host,
      // MySQL 8 (caching_sha2_password) vraagt na een herstart om de RSA-sleutel van de server.
      // Draait de database op dezelfde machine, dan gaat er niets over het netwerk en is dat veilig.
      allowPublicKeyRetrieval: LOKAAL.includes(host),
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      connectionLimit: 5,
      connectTimeout: 5000,
    });
  }
  return globalThis.mysqlPool;
}
