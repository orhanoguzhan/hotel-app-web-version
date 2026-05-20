const sql = require('mssql');
const config = {
  server: 'DESKTOP-SFEU4LB',
  database: 'RmosFront',
  user: 'sa',
  password: 'anadolu72',
  options: { encrypt: false, trustServerCertificate: true },
  connectionTimeout: 5000,
};

async function main() {
  const pool = await sql.connect(config);
  const tables = await pool.request().query(
    "SELECT TABLE_SCHEMA, TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE='BASE TABLE' ORDER BY TABLE_SCHEMA, TABLE_NAME"
  );
  console.log('TABLOLAR:');
  for (const t of tables.recordset) {
    console.log('\n--- ' + t.TABLE_SCHEMA + '.' + t.TABLE_NAME + ' ---');
    const cols = await pool.request().query(
      "SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='" + t.TABLE_SCHEMA + "' AND TABLE_NAME='" + t.TABLE_NAME + "' ORDER BY ORDINAL_POSITION"
    );
    cols.recordset.forEach(c => console.log('  ' + c.COLUMN_NAME + ' (' + c.DATA_TYPE + ')' + (c.IS_NULLABLE === 'NO' ? ' NOT NULL' : '')));
  }
  await pool.close();
}
main().then(() => process.exit(0)).catch(e => { console.error('HATA:', e.message); process.exit(1); });
