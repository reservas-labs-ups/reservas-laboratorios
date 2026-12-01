import db from '../../database/connection.js';

function obtenerTodas() {
    return db.prepare(`
        SELECT mat_codigo AS codigo, mat_nombre AS nombre
        FROM LAB_MATERIAS
        ORDER BY mat_nombre
    `).all();
}

export { obtenerTodas };
