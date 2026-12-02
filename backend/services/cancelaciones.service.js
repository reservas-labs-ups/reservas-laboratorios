import db from '../../database/connection.js';
import { textoFranja } from '../utils/formato.js';
import * as notificacionesService from './notificaciones.service.js';

const FILTROS = {
    laboratorioCodigo: 'r.lab_codigo = ?',
    equipoCodigo: 'r.equ_codigo = ?',
    horarioCodigo: 'r.hor_codigo = ?',
    dia: 'r.res_dia = ?',
};

function obtenerReservasFuturas(filtros) {
    const condiciones = [
        "r.res_estado IN ('P', 'A')",
        "r.res_dia || ' ' || printf('%02d:00:00', h.hor_hora_inicio) > datetime('now', 'localtime')",
    ];
    const valores = [];

    for (const [campo, valor] of Object.entries(filtros)) {
        if (valor === undefined || valor === null) continue;
        condiciones.push(FILTROS[campo]);
        valores.push(valor);
    }

    return db
        .prepare(`
            SELECT r.res_codigo AS codigo, r.usu_codigo AS usuarioCodigo, r.lab_codigo AS laboratorioCodigo, r.res_dia AS dia,
                   h.hor_hora_inicio AS horaInicio, h.hor_hora_final AS horaFinal, l.lab_nombre AS laboratorio
            FROM LAB_RESERVAS r
            JOIN LAB_HORARIOS h ON h.hor_codigo = r.hor_codigo
            JOIN LAB_LABORATORIOS l ON l.lab_codigo = r.lab_codigo
            WHERE ${condiciones.join(' AND ')}
        `)
        .all(...valores);
}

function cancelarReservasFuturas(filtros, motivo) {
    const reservas = obtenerReservasFuturas(filtros);
    const cancelar = db.prepare("UPDATE LAB_RESERVAS SET res_estado = 'C', res_mensaje = ? WHERE res_codigo = ?");

    for (const reserva of reservas) {
        cancelar.run(motivo, reserva.codigo);
        notificacionesService.crear({
            usuarioCodigo: reserva.usuarioCodigo,
            mensaje: `Tu reserva de ${textoFranja(reserva)} fue cancelada: ${motivo}.`,
        });
    }

    return reservas.length;
}

export { obtenerReservasFuturas, cancelarReservasFuturas };
