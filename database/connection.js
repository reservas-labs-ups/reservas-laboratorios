import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'app.db');
const schemaPath = path.join(__dirname, 'schema.sql');

// 1. Conectar o crear el archivo app.db
const db = new DatabaseSync(dbPath);

// 2. Optimizaciones recomendadas para web
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// 3. Ejecutar el esquema automáticamente
const schema = fs.readFileSync(schemaPath, 'utf-8');
db.exec(schema);

export default db;