import db, { transaccion } from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import { cancelarReservasFuturas, obtenerReservasFuturas } from './cancelaciones.service.js';

const SELECT_EQUIPO = `
    SELECT
        e.equ_codigo AS codigo,
        e.equ_inventario AS inventario,
        e.equ_tipo AS tipo,
        e.equ_estado AS estado,
        e.lab_codigo AS laboratorioCodigo,
        l.lab_ubicacion AS laboratorio,
        l.lab_nombre AS labNombre
    FROM LAB_EQUIPOS e
    JOIN LAB_LABORATORIOS l ON l.lab_codigo = e.lab_codigo
`;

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

function obtenerDisponibles({ laboratorio, dia, horario }) {
    return db
        .prepare(`
            ${SELECT_EQUIPO}
            WHERE e.lab_codigo = ? AND e.equ_estado = 'O'
              AND NOT EXISTS (
                  SELECT 1 FROM LAB_RESERVAS r
                  WHERE r.equ_codigo = e.equ_codigo AND r.res_dia = ? AND r.hor_codigo = ?
                    AND r.res_estado IN ('P', 'A')
              )
            ORDER BY e.equ_inventario
        `)
        .all(Number(laboratorio), dia, Number(horario));
}

function obtenerPorId(id) {
    const equipo = db.prepare(`${SELECT_EQUIPO} WHERE e.equ_codigo = ?`).get(id);
    if (!equipo) {
        throw new HttpError(404, 'Equipo no encontrado');
    }
    return equipo;
}

function crear({ inventario, tipo, estado, laboratorioCodigo }) {
    const { lastInsertRowid } = db
        .prepare('INSERT INTO LAB_EQUIPOS (equ_inventario, equ_tipo, equ_estado, lab_codigo) VALUES (?, ?, ?, ?)')
        .run(inventario.trim().toUpperCase(), tipo.trim(), estado ?? 'O', Number(laboratorioCodigo));

    return obtenerPorId(lastInsertRowid);
}

function actualizar(id, { inventario, tipo, estado, laboratorioCodigo }) {
    const anterior = obtenerPorId(id);
    const cambiaDeLaboratorio = laboratorioCodigo !== undefined && Number(laboratorioCodigo) !== anterior.laboratorioCodigo;

    if (cambiaDeLaboratorio && obtenerReservasFuturas({ equipoCodigo: id }).length) {
        throw new HttpError(409, 'No se puede mover un equipo que tiene reservas activas');
    }

    return transaccion(() => {
        db.prepare(`
            UPDATE LAB_EQUIPOS SET
                equ_inventario = COALESCE(?, equ_inventario),
                equ_tipo = COALESCE(?, equ_tipo),
                equ_estado = COALESCE(?, equ_estado),
                lab_codigo = COALESCE(?, lab_codigo)
            WHERE equ_codigo = ?
        `).run(
            inventario?.trim().toUpperCase() ?? null,
            tipo?.trim() ?? null,
            estado ?? null,
            laboratorioCodigo !== undefined ? Number(laboratorioCodigo) : null,
            id
        );

        if (estado && estado !== 'O' && anterior.estado === 'O') {
            cancelarReservasFuturas({ equipoCodigo: id }, 'el equipo quedó fuera de servicio');
        }

        return obtenerPorId(id);
    });
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_EQUIPOS WHERE equ_codigo = ?').run(id);
}

export { obtenerTodos, obtenerDisponibles, obtenerPorId, crear, actualizar, eliminar };
