import db, { transaccion } from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import { cancelarReservasFuturas } from './cancelaciones.service.js';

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

function crear({ nombre, ubicacion, capacidad, estado, software }) {
    return transaccion(() => {
        const { lastInsertRowid } = db
            .prepare(`
                INSERT INTO LAB_LABORATORIOS (lab_nombre, lab_ubicacion, lab_capacidad, lab_estado, lab_software)
                VALUES (?, ?, ?, ?, ?)
            `)
            .run(nombre.trim(), ubicacion.trim(), Number(capacidad), estado ?? 'D', software.trim());

        db.prepare('INSERT INTO LAB_ATENCION (lab_codigo, hor_codigo) SELECT ?, hor_codigo FROM LAB_HORARIOS').run(lastInsertRowid);

        return obtenerPorId(lastInsertRowid);
    });
}

function validarCapacidad(id, capacidad) {
    const { maximo } = db
        .prepare(`
            SELECT COALESCE(MAX(ocupados), 0) AS maximo FROM (
                SELECT COUNT(*) AS ocupados FROM LAB_RESERVAS
                WHERE lab_codigo = ? AND equ_codigo IS NOT NULL AND res_estado IN ('P', 'A')
                GROUP BY res_dia, hor_codigo
            )
        `)
        .get(id);

    if (capacidad < maximo) {
        throw new HttpError(409, `La capacidad no puede ser menor a ${maximo}: ya hay puestos reservados en una franja`);
    }
}

function actualizar(id, { nombre, ubicacion, capacidad, estado, software, foto }) {
    const anterior = obtenerPorId(id);
    if (capacidad !== undefined) validarCapacidad(id, Number(capacidad));

    return transaccion(() => {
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
            nombre?.trim() ?? null,
            ubicacion?.trim() ?? null,
            capacidad !== undefined ? Number(capacidad) : null,
            estado ?? null,
            software?.trim() ?? null,
            foto ?? null,
            id
        );

        if (estado === 'M' && anterior.estado !== 'M') {
            cancelarReservasFuturas({ laboratorioCodigo: id }, 'el laboratorio pasó a mantenimiento');
        }

        return obtenerPorId(id);
    });
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_LABORATORIOS WHERE lab_codigo = ?').run(id);
}

export { obtenerTodos, obtenerPorId, crear, actualizar, eliminar };
