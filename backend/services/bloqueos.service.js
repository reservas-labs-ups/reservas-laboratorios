import db, { transaccion } from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import { textoFranja, inicioDeFranja } from '../utils/formato.js';
import * as horariosService from './horarios.service.js';
import * as laboratoriosService from './laboratorios.service.js';
import * as notificacionesService from './notificaciones.service.js';
import { cancelarReservasFuturas, obtenerReservasFuturas } from './cancelaciones.service.js';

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

function validarSinCruce(fecha, laboratorio, horario) {
    const existente = db
        .prepare(`
            SELECT 1 FROM LAB_BLOQUEOS
            WHERE blo_fecha = ?
              AND (lab_codigo = ? OR lab_codigo IS NULL OR ? IS NULL)
              AND (hor_codigo = ? OR hor_codigo IS NULL OR ? IS NULL)
            LIMIT 1
        `)
        .get(fecha, laboratorio, laboratorio, horario, horario);

    if (existente) {
        throw new HttpError(409, 'Ya existe un bloqueo que coincide con esa fecha, laboratorio y franja');
    }
}

function crear({ fecha, tipo, motivo, horarioCodigo, laboratorioCodigo }) {
    const horario = horarioCodigo ? Number(horarioCodigo) : null;
    const laboratorio = laboratorioCodigo ? Number(laboratorioCodigo) : null;

    if (horario) horariosService.obtenerPorId(horario);
    if (laboratorio) laboratoriosService.obtenerPorId(laboratorio);
    validarSinCruce(fecha, laboratorio, horario);

    return transaccion(() => {
        const { lastInsertRowid } = db
            .prepare('INSERT INTO LAB_BLOQUEOS (blo_fecha, blo_tipo, blo_motivo, hor_codigo, lab_codigo) VALUES (?, ?, ?, ?, ?)')
            .run(fecha, tipo, motivo.trim(), horario, laboratorio);

        cancelarReservasFuturas(
            { dia: fecha, laboratorioCodigo: laboratorio, horarioCodigo: horario },
            `la franja fue bloqueada (${motivo.trim()})`
        );

        return obtenerPorId(lastInsertRowid);
    });
}

function crearClaseFija(datos, usuario) {
    const horario = horariosService.obtenerPorId(Number(datos.horarioCodigo));
    const laboratorio = laboratoriosService.obtenerPorId(Number(datos.laboratorioCodigo));

    if (inicioDeFranja(datos.fecha, horario.horaInicio) <= new Date()) {
        throw new HttpError(400, 'La clase fija debe programarse para una fecha y hora futuras');
    }
    if (laboratorio.estado === 'M') {
        throw new HttpError(409, 'No se puede programar una clase fija en un laboratorio en mantenimiento');
    }
    if (!horariosService.atiendeLaboratorio(laboratorio.codigo, horario.codigo)) {
        throw new HttpError(400, 'El laboratorio no atiende en esa franja horaria');
    }

    const reservas = obtenerReservasFuturas({ dia: datos.fecha, horarioCodigo: horario.codigo });
    const hayCruce = reservas.some(
        (reserva) => reserva.laboratorioCodigo === laboratorio.codigo || reserva.usuarioCodigo === usuario.codigo
    );
    if (hayCruce) {
        throw new HttpError(409, 'Ya hay una reserva en esa franja; no se puede registrar la clase fija');
    }

    const bloqueo = crear({ ...datos, tipo: 'C' });
    notificacionesService.notificarAdministradores(
        `Nueva clase fija de ${usuario.nombre}: ${textoFranja({ ...bloqueo, dia: bloqueo.fecha })}.`
    );
    return bloqueo;
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_BLOQUEOS WHERE blo_codigo = ?').run(id);
}

export { obtenerTodos, obtenerPorId, crear, crearClaseFija, eliminar };
