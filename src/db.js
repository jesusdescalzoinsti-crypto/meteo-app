const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

/**
 * Abre (o crea) la base de datos SQLite y aplica schema.sql.
 * @param {string} ruta - Ruta del fichero .db o ':memory:'
 */
function crearBaseDatos(ruta) {
    if (ruta !== ':memory:') fs.mkdirSync(path.dirname(ruta), { recursive: true });
    const db = new Database(ruta);
    db.pragma('journal_mode = WAL');
    db.exec(fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8'));
    return db;
}

module.exports = { crearBaseDatos };
