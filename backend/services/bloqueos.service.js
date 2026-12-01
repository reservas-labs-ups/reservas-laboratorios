import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import * as horariosService from './horarios.service.js';
import * as laboratoriosService from './laboratorios.service.js';
import * as notificacionesService from './notificaciones.service.js';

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
    const horario = horarioCodigo ? Number(horarioCodigo) : null;
    const laboratorio = laboratorioCodigo ? Number(laboratorioCodigo) : null;
    const existente = db.prepare(`
        SELECT 1 FROM LAB_BLOQUEOS
        WHERE blo_fecha = ?
          AND (lab_codigo = ? OR lab_codigo IS NULL OR ? IS NULL)
          AND (hor_codigo = ? OR hor_codigo IS NULL OR ? IS NULL)
        LIMIT 1
    `).get(fecha, laboratorio, laboratorio, horario, horario);
    if (existente) {
        throw new HttpError(409, 'Ya existe un bloqueo que coincide con esa fecha, laboratorio y franja');
    }
    const resultado = db
        .prepare(`
            INSERT INTO LAB_BLOQUEOS (blo_fecha, blo_tipo, blo_motivo, hor_codigo, lab_codigo)
            VALUES (?, ?, ?, ?, ?)
        `)
        .run(
            fecha,
            tipo,
            motivo,
            horario,
            laboratorio
        );

    return obtenerPorId(resultado.lastInsertRowid);
}

function crearClaseFija(datos, usuarioCodigo) {
    const { fecha, horarioCodigo, laboratorioCodigo } = datos;
    const horario = horariosService.obtenerPorId(Number(horarioCodigo));
    const laboratorio = laboratoriosService.obtenerPorId(Number(laboratorioCodigo));
    const hora = String(horario.horaInicio).padStart(2, '0');
    if (new Date(`${fecha}T${hora}:00:00`) <= new Date()) {
        throw new HttpError(400, 'La clase fija debe programarse para una fecha y hora futuras');
    }
    if (laboratorio.estado === 'M') {
        throw new HttpError(409, 'No se puede programar una clase fija en un laboratorio en mantenimiento');
    }
    const reservaExistente = db.prepare(`
        SELECT 1 FROM LAB_RESERVAS
        WHERE res_dia = ? AND hor_codigo = ?
          AND (lab_codigo = ? OR usu_codigo = ?)
          AND res_estado IN ('P', 'A')
        LIMIT 1
    `).get(fecha, Number(horarioCodigo), Number(laboratorioCodigo), Number(usuarioCodigo));
    if (reservaExistente) {
        throw new HttpError(409, 'Ya hay una reserva en esa franja; no se puede registrar la clase fija');
    }
    const bloqueo = crear({ ...datos, tipo: 'C' });
    const docente = db.prepare('SELECT usu_nombre AS nombre FROM LAB_USUARIOS WHERE usu_codigo = ?').get(Number(usuarioCodigo));
    const administradores = db.prepare("SELECT usu_codigo AS codigo FROM LAB_USUARIOS WHERE usu_rol = 'A'").all();
    for (const administrador of administradores) {
        notificacionesService.crear({
            usuarioCodigo: administrador.codigo,
            mensaje: `Nueva clase fija de ${docente?.nombre ?? 'un docente'} en ${laboratorio.nombre}, ${fecha} de ${String(horario.horaInicio).padStart(2, '0')}:00 a ${String(horario.horaFinal).padStart(2, '0')}:00.`,
        });
    }
    return bloqueo;
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_BLOQUEOS WHERE blo_codigo = ?').run(id);
}

export { obtenerTodos, obtenerPorId, crear, crearClaseFija, eliminar };
