import db, { transaccion } from '../../database/connection.js';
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
        e.equ_inventario AS equipoInventario,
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

const NOMBRES_ESTADO = { P: 'pendiente', R: 'en revisión', A: 'arreglada' };
const NOMBRES_PRIORIDAD = { B: 'baja', M: 'media', A: 'alta' };

function crear({ descripcion, prioridad, usuarioCodigo, equipoCodigo }) {
    equiposService.obtenerPorId(Number(equipoCodigo));

    const { lastInsertRowid } = db
        .prepare(`
            INSERT INTO LAB_INCIDENCIAS (inc_descripcion, inc_prioridad, inc_estado, usu_codigo, equ_codigo)
            VALUES (?, ?, 'P', ?, ?)
        `)
        .run(descripcion.trim(), prioridad ?? 'M', Number(usuarioCodigo), Number(equipoCodigo));

    const incidencia = obtenerPorId(lastInsertRowid);
    notificacionesService.notificarAdministradores(
        `Nueva incidencia de ${incidencia.usuario}: ${incidencia.equipoInventario} en ${incidencia.laboratorio} (prioridad ${NOMBRES_PRIORIDAD[incidencia.prioridad]}).`
    );
    return incidencia;
}

function gestionar(id, { estado, estadoEquipo }) {
    const incidencia = obtenerPorId(id);
    const nuevoEstadoEquipo = estadoEquipo ?? (estado === 'A' && incidencia.estadoEquipo !== 'O' ? 'O' : undefined);

    return transaccion(() => {
        if (estado) {
            db.prepare('UPDATE LAB_INCIDENCIAS SET inc_estado = ? WHERE inc_codigo = ?').run(estado, id);
        }
        if (nuevoEstadoEquipo) {
            equiposService.actualizar(incidencia.equipoCodigo, { estado: nuevoEstadoEquipo });
        }

        notificacionesService.crear({
            usuarioCodigo: incidencia.usuarioCodigo,
            mensaje: `Tu incidencia sobre ${incidencia.equipoInventario} (${incidencia.laboratorio}) ahora está ${NOMBRES_ESTADO[estado ?? incidencia.estado]}.`,
        });

        return obtenerPorId(id);
    });
}

function actualizar(id, { descripcion, prioridad, equipoCodigo }) {
    obtenerPorId(id);
    equiposService.obtenerPorId(Number(equipoCodigo));
    db.prepare('UPDATE LAB_INCIDENCIAS SET inc_descripcion = ?, inc_prioridad = ?, equ_codigo = ? WHERE inc_codigo = ?')
        .run(descripcion.trim(), prioridad, Number(equipoCodigo), id);
    return obtenerPorId(id);
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_INCIDENCIAS WHERE inc_codigo = ?').run(id);
}

export { obtenerTodas, obtenerPorId, crear, gestionar, actualizar, eliminar };
