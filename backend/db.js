const mysql = require('mysql2/promise');

let pool = null;

async function init(config) {
  pool = mysql.createPool(config);
  const conn = await pool.getConnection();
  conn.release();
  return pool;
}

function getPool() {
  return pool;
}

async function close() {
  if (pool) await pool.end();
}

module.exports = { init, getPool, close };
