import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import * as notificacionesService from './notificaciones.service.js';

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
    const anterior = obtenerPorId(id);
    const pasarAMantenimiento = estado === 'M' && anterior.estado !== 'M';

    const actualizarDatos = db.transaction(() => {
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

        if (pasarAMantenimiento) {
            const reservas = db.prepare(`
                SELECT r.res_codigo AS codigo, r.usu_codigo AS usuarioCodigo,
                       r.res_dia AS dia, h.hor_hora_inicio AS horaInicio,
                       h.hor_hora_final AS horaFinal, l.lab_nombre AS laboratorio
                FROM LAB_RESERVAS r
                JOIN LAB_HORARIOS h ON h.hor_codigo = r.hor_codigo
                JOIN LAB_LABORATORIOS l ON l.lab_codigo = r.lab_codigo
                WHERE r.lab_codigo = ? AND r.res_estado IN ('P', 'A')
            `).all(id);
            const mensajeCancelacion = 'Cancelada automáticamente porque el laboratorio pasó a mantenimiento';
            const cancelar = db.prepare(`
                UPDATE LAB_RESERVAS
                SET res_estado = 'C', res_mensaje = ?
                WHERE res_codigo = ? AND res_estado IN ('P', 'A')
            `);
            for (const reserva of reservas) {
                if (!cancelar.run(mensajeCancelacion, reserva.codigo).changes) continue;
                notificacionesService.crear({
                    usuarioCodigo: reserva.usuarioCodigo,
                    mensaje: `Tu reserva de ${reserva.laboratorio} del ${reserva.dia}, de ${String(reserva.horaInicio).padStart(2, '0')}:00 a ${String(reserva.horaFinal).padStart(2, '0')}:00 se canceló porque el laboratorio pasó a mantenimiento.`,
                });
            }
        }

        return obtenerPorId(id);
    });
    return actualizarDatos();
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_LABORATORIOS WHERE lab_codigo = ?').run(id);
}

export { obtenerTodos, obtenerPorId, crear, actualizar, eliminar };
