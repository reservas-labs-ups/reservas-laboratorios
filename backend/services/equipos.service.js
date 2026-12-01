import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';

const SELECT_EQUIPO = `
    SELECT
        e.equ_codigo AS codigo,
        e.equ_tipo AS tipo,
        e.equ_estado AS estado,
        e.lab_codigo AS laboratorioCodigo,
        l.lab_ubicacion AS laboratorio,
        l.lab_nombre AS labNombre
    FROM LAB_EQUIPOS e
    JOIN LAB_LABORATORIOS l ON l.lab_codigo = e.lab_codigo
`;

// Filtros x laboratorio y estado
function obtenerTodos({ laboratorio, estado } = {}) {
    const condiciones = [];
    const valores = [];

    if (laboratorio) {
        condiciones.push('e.lab_codigo = ?');
        valores.push(Number(laboratorio));
    }
    if (estado) {
        condiciones.push('e.equ_estado = ?');
        valores.push(estado);
    }

    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    return db.prepare(`${SELECT_EQUIPO} ${where} ORDER BY e.equ_codigo`).all(...valores);
}

function obtenerPorId(id) {
    const equipo = db.prepare(`${SELECT_EQUIPO} WHERE e.equ_codigo = ?`).get(id);
    if (!equipo) {
        throw new HttpError(404, 'Equipo no encontrado');
    }
    return equipo;
}

function crear({ tipo, estado, laboratorioCodigo }) {
    const resultado = db
        .prepare('INSERT INTO LAB_EQUIPOS (equ_tipo, equ_estado, lab_codigo) VALUES (?, ?, ?)')
        .run(tipo, estado ?? 'O', Number(laboratorioCodigo));

    return obtenerPorId(resultado.lastInsertRowid);
}

// actualizar equipo 
function actualizar(id, { tipo, estado, laboratorioCodigo }) {
    obtenerPorId(id);

    db.prepare(`
        UPDATE LAB_EQUIPOS SET
            equ_tipo = COALESCE(?, equ_tipo),
            equ_estado = COALESCE(?, equ_estado),
            lab_codigo = COALESCE(?, lab_codigo)
        WHERE equ_codigo = ?
    `).run(
        tipo ?? null,
        estado ?? null,
        laboratorioCodigo !== undefined ? Number(laboratorioCodigo) : null,
        id
    );

    return obtenerPorId(id);
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_EQUIPOS WHERE equ_codigo = ?').run(id);
}

export { obtenerTodos, obtenerPorId, crear, actualizar, eliminar };
