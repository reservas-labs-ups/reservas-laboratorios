import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from './connection.js';

const databaseDir = path.dirname(fileURLToPath(import.meta.url));
const seedSql = fs.readFileSync(path.join(databaseDir, 'seed.sql'), 'utf8');

const tables = [
    'LAB_RESERVAS',
    'LAB_NOTIFICACIONES',
    'LAB_INCIDENCIAS',
    'LAB_EQUIPOS',
    'LAB_USUARIOS',
    'LAB_MATERIAS',
    'LAB_HORARIOS',
    'LAB_LABORATORIOS',
];

try {
    db.exec('PRAGMA foreign_keys = OFF;');
    db.exec('BEGIN;');

    for (const table of tables) {
        db.exec(`DELETE FROM ${table};`);
    }

    db.exec("DELETE FROM sqlite_sequence WHERE name LIKE 'LAB_%';");
    db.exec(seedSql);
    db.exec('COMMIT;');

    console.log('Base de datos reiniciada y seeds cargados correctamente.');
} catch (error) {
    try {
        db.exec('ROLLBACK;');
    } catch {}

    console.error('Error al reiniciar la base de datos:', error.message);
    process.exitCode = 1;
} finally {
    db.close();
}
