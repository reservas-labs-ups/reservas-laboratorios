import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import * as equiposService from './equipos.service.js';
import * as notificacionesService from './notificaciones.service.js';

const SELECT_INCIDENCIA = `
    SELECT
        i.inc_codigo AS codigo,
        i.inc_descripcion AS descripcion,
        i.inc_prioridad AS prioridad,
        i.inc_estado AS estado,
        i.inc_fecha AS fecha,
        i.usu_codigo AS usuarioCodigo,
        u.usu_nombre AS usuario,
        i.equ_codigo AS equipoCodigo,
        e.equ_tipo AS equipo,
        e.equ_estado AS estadoEquipo,
        e.lab_codigo AS laboratorioCodigo,
        l.lab_nombre AS laboratorio
    FROM LAB_INCIDENCIAS i
    JOIN LAB_USUARIOS u ON u.usu_codigo = i.usu_codigo
    JOIN LAB_EQUIPOS e ON e.equ_codigo = i.equ_codigo
    JOIN LAB_LABORATORIOS l ON l.lab_codigo = e.lab_codigo
`;

// Filtros x parámetro ?usuario=5&estado=P&prioridad=A
function obtenerTodas({ usuario, estado, prioridad } = {}) {
    const condiciones = [];
    const valores = [];

    if (usuario) {
        condiciones.push('i.usu_codigo = ?');
        valores.push(Number(usuario));
    }
    if (estado) {
        condiciones.push('i.inc_estado = ?');
        valores.push(estado);
    }
    if (prioridad) {
        condiciones.push('i.inc_prioridad = ?');
        valores.push(prioridad);
    }

    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    return db.prepare(`${SELECT_INCIDENCIA} ${where} ORDER BY i.inc_fecha DESC`).all(...valores);
}

function obtenerPorId(id) {
    const incidencia = db.prepare(`${SELECT_INCIDENCIA} WHERE i.inc_codigo = ?`).get(id);
    if (!incidencia) {
        throw new HttpError(404, 'Incidencia no encontrada');
    }
    return incidencia;
}

function crear({ descripcion, prioridad, usuarioCodigo, equipoCodigo }) {
    equiposService.obtenerPorId(Number(equipoCodigo));

    const resultado = db
        .prepare(`
            INSERT INTO LAB_INCIDENCIAS (inc_descripcion, inc_prioridad, inc_estado, usu_codigo, equ_codigo)
            VALUES (?, ?, 'P', ?, ?)
        `)
        .run(descripcion, prioridad ?? 'M', Number(usuarioCodigo), Number(equipoCodigo));

    const incidencia = obtenerPorId(resultado.lastInsertRowid);
    const administradores = db.prepare("SELECT usu_codigo AS codigo FROM LAB_USUARIOS WHERE usu_rol = 'A'").all();
    for (const administrador of administradores) {
        notificacionesService.crear({
            usuarioCodigo: administrador.codigo,
            mensaje: `Nueva incidencia de ${incidencia.usuario}: ${incidencia.equipo} en ${incidencia.laboratorio} (prioridad ${incidencia.prioridad}).`,
        });
    }
    return incidencia;
}

const NOMBRES_ESTADO = { P: 'pendiente', R: 'en revisión', A: 'arreglada' };

function gestionar(id, { estado, estadoEquipo }) {
    const incidencia = obtenerPorId(id);

    if (estado) {
        db.prepare('UPDATE LAB_INCIDENCIAS SET inc_estado = ? WHERE inc_codigo = ?').run(estado, id);
    }
    if (estadoEquipo) {
        equiposService.actualizar(incidencia.equipoCodigo, { estado: estadoEquipo });
    }

    const nuevoEstado = NOMBRES_ESTADO[estado ?? incidencia.estado];
    notificacionesService.crear({
        usuarioCodigo: incidencia.usuarioCodigo,
        mensaje: `Su incidencia sobre ${incidencia.equipo} (${incidencia.laboratorio}) ahora está ${nuevoEstado}`,
    });

    return obtenerPorId(id);
}

function actualizar(id, { descripcion, prioridad, equipoCodigo }) {
    obtenerPorId(id);
    equiposService.obtenerPorId(Number(equipoCodigo));
    db.prepare(`UPDATE LAB_INCIDENCIAS SET inc_descripcion = ?, inc_prioridad = ?, equ_codigo = ? WHERE inc_codigo = ?`)
        .run(descripcion, prioridad, Number(equipoCodigo), id);
    return obtenerPorId(id);
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_INCIDENCIAS WHERE inc_codigo = ?').run(id);
}

export { obtenerTodas, obtenerPorId, crear, gestionar, actualizar, eliminar };
