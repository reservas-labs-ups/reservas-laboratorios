import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from './connection.js';

const databaseDir = path.dirname(fileURLToPath(import.meta.url));
const schemaSql = fs.readFileSync(path.join(databaseDir, 'schema.sql'), 'utf8');
const seedSql = fs.readFileSync(path.join(databaseDir, 'seed.sql'), 'utf8');

const tables = [
    'LAB_RESERVAS',
    'LAB_NOTIFICACIONES',
    'LAB_INCIDENCIAS',
    'LAB_BLOQUEOS',
    'LAB_EQUIPOS',
    'LAB_USUARIOS',
    'LAB_MATERIAS',
    'LAB_ATENCION',
    'LAB_HORARIOS',
    'LAB_LABORATORIOS',
];

try {
    db.exec('PRAGMA foreign_keys = OFF;');
    db.exec('BEGIN;');

    for (const table of tables) {
        db.exec(`DROP TABLE IF EXISTS ${table};`);
    }
    db.exec(schemaSql);
    db.exec(seedSql);

    db.exec('COMMIT;');
    console.log('Base de datos recreada y seeds cargados correctamente.');
} catch (error) {
    try {
        db.exec('ROLLBACK;');
    } catch {}

    console.error('Error al reiniciar la base de datos:', error.message);
    process.exitCode = 1;
} finally {
    db.close();
}