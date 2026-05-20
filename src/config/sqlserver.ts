import sql from 'mssql';

const config: sql.config = {
  server: 'DESKTOP-SFEU4LB',
  database: 'RmosFront',
  user: 'sa',
  password: 'anadolu72',
  options: { encrypt: false, trustServerCertificate: true },
  connectionTimeout: 5000,
  requestTimeout: 10000,
};

let pool: sql.ConnectionPool | null = null;

export async function getSqlPool(): Promise<sql.ConnectionPool> {
  if (pool) return pool;
  pool = await sql.connect(config);
  return pool;
}

export async function closeSqlPool(): Promise<void> {
  if (pool) { await pool.close(); pool = null; }
}
