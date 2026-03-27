// db.js — inicializa la conexión SQLite y crea la tabla si no existe.
// Se importa una sola vez y se reutiliza en toda la app (singleton).
// better-sqlite3 es síncrono: sin callbacks ni Promises, ideal para un
// backend simple donde la concurrencia no es un problema.

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'db', 'database.sqlite');

const db = new Database(dbPath);

// WAL mejora la performance de lecturas concurrentes
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS sales (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    customer   TEXT    NOT NULL,
    product    TEXT    NOT NULL,
    amount     REAL    NOT NULL CHECK(amount > 0),
    score      INTEGER CHECK(score BETWEEN 1 AND 5),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Migración: renombrar columna si viene de versión anterior
try {
  db.exec('ALTER TABLE sales RENAME COLUMN client TO customer');
} catch (_) { /* ya fue renombrada o la tabla es nueva */ }

module.exports = db;
