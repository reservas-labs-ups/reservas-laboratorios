import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from './connection.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.join(__dirname, 'seed.sql');

const seedSql = fs.readFileSync(seedPath, 'utf-8');

try {
    db.exec(seedSql);
    console.log('Datos seed insertados correctamente.');
} catch (error) {
    console.error('Error al insertar datos seed:', error.message);
}