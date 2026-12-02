import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, process.env.DB_PATH || 'app.db');
const schemaPath = path.join(__dirname, 'schema.sql');

const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');
db.exec(fs.readFileSync(schemaPath, 'utf-8'));

function transaccion(operacion) {
    db.exec('SAVEPOINT transaccion');
    try {
        const resultado = operacion();
        db.exec('RELEASE transaccion');
        return resultado;
    } catch (error) {
        db.exec('ROLLBACK TO transaccion');
        db.exec('RELEASE transaccion');
        throw error;
    }
}

export { transaccion };
export default db;
