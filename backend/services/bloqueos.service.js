import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';

const SELECT_BLOQUEO = `
    SELECT
        b.blo_codigo AS codigo,
        b.blo_fecha AS fecha,
        b.blo_tipo AS tipo,
        b.blo_motivo AS motivo,
        b.hor_codigo AS horarioCodigo,
        h.hor_hora_inicio AS horaInicio,
        h.hor_hora_final AS horaFinal,
        b.lab_codigo AS laboratorioCodigo,
        l.lab_nombre AS laboratorio
    FROM LAB_BLOQUEOS b
    LEFT JOIN LAB_HORARIOS h ON h.hor_codigo = b.hor_codigo
    LEFT JOIN LAB_LABORATORIOS l ON l.lab_codigo = b.lab_codigo
`;

// Filtro x parámetro ?laboratorio=2&fecha=2026-12-02&tipo=M
function obtenerTodos({ laboratorio, fecha, tipo } = {}) {
    const condiciones = [];
    const valores = [];

    if (laboratorio) {
        condiciones.push('(b.lab_codigo = ? OR b.lab_codigo IS NULL)');
        valores.push(Number(laboratorio));
    }
    if (fecha) {
        condiciones.push('b.blo_fecha = ?');
        valores.push(fecha);
    }
    if (tipo) {
        condiciones.push('b.blo_tipo = ?');
        valores.push(tipo);
    }

    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    return db.prepare(`${SELECT_BLOQUEO} ${where} ORDER BY b.blo_fecha, h.hor_hora_inicio`).all(...valores);
}

function obtenerPorId(id) {
    const bloqueo = db.prepare(`${SELECT_BLOQUEO} WHERE b.blo_codigo = ?`).get(id);
    if (!bloqueo) {
        throw new HttpError(404, 'Bloqueo no encontrado');
    }
    return bloqueo;
}

function crear({ fecha, tipo, motivo, horarioCodigo, laboratorioCodigo }) {
    const resultado = db
        .prepare(`
            INSERT INTO LAB_BLOQUEOS (blo_fecha, blo_tipo, blo_motivo, hor_codigo, lab_codigo)
            VALUES (?, ?, ?, ?, ?)
        `)
        .run(
            fecha,
            tipo,
            motivo,
            horarioCodigo ? Number(horarioCodigo) : null,
            laboratorioCodigo ? Number(laboratorioCodigo) : null
        );

    return obtenerPorId(resultado.lastInsertRowid);
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_BLOQUEOS WHERE blo_codigo = ?').run(id);
}

export { obtenerTodos, obtenerPorId, crear, eliminar };