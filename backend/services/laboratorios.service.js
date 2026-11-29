import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';

const SELECT_LABORATORIO = `
    SELECT
        lab_codigo AS codigo,
        lab_nombre AS nombre,
        lab_ubicacion AS ubicacion,
        lab_capacidad AS capacidad,
        lab_estado AS estado,
        lab_software AS software,
        lab_foto AS foto
    FROM LAB_LABORATORIOS
`;

// Filtro x parámetro ?estado=D
function obtenerTodos({ estado } = {}) {
    if (estado) {
        return db.prepare(`${SELECT_LABORATORIO} WHERE lab_estado = ? ORDER BY lab_codigo`).all(estado);
    }
    return db.prepare(`${SELECT_LABORATORIO} ORDER BY lab_codigo`).all();
}

function obtenerPorId(id) {
    const laboratorio = db.prepare(`${SELECT_LABORATORIO} WHERE lab_codigo = ?`).get(id);
    if (!laboratorio) {
        throw new HttpError(404, 'Laboratorio no encontrado');
    }
    return laboratorio;
}

function crear({ nombre, ubicacion, capacidad, estado, software, foto }) {
    const resultado = db
        .prepare(`
            INSERT INTO LAB_LABORATORIOS (lab_nombre, lab_ubicacion, lab_capacidad, lab_estado, lab_software, lab_foto)
            VALUES (?, ?, ?, ?, ?, ?)
        `)
        .run(nombre, ubicacion, Number(capacidad), estado ?? 'D', software, foto ?? '');

    return obtenerPorId(resultado.lastInsertRowid);
}

// actualiza los campos
function actualizar(id, { nombre, ubicacion, capacidad, estado, software, foto }) {
    obtenerPorId(id);

    db.prepare(`
        UPDATE LAB_LABORATORIOS SET
            lab_nombre = COALESCE(?, lab_nombre),
            lab_ubicacion = COALESCE(?, lab_ubicacion),
            lab_capacidad = COALESCE(?, lab_capacidad),
            lab_estado = COALESCE(?, lab_estado),
            lab_software = COALESCE(?, lab_software),
            lab_foto = COALESCE(?, lab_foto)
        WHERE lab_codigo = ?
    `).run(
        nombre ?? null,
        ubicacion ?? null,
        capacidad !== undefined ? Number(capacidad) : null,
        estado ?? null,
        software ?? null,
        foto ?? null,
        id
    );

    return obtenerPorId(id);
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_LABORATORIOS WHERE lab_codigo = ?').run(id);
}

export { obtenerTodos, obtenerPorId, crear, actualizar, eliminar };