import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';

const SELECT_NOTIFICACION = `
    SELECT
        not_codigo AS codigo,
        not_mensaje AS mensaje,
        not_estado AS estado,
        not_fecha AS fecha,
        usu_codigo AS usuarioCodigo
    FROM LAB_NOTIFICACIONES
`;

// Filtros opcionales: ?usuario=3&estado=N
function obtenerTodas({ usuario, estado } = {}) {
    const condiciones = [];
    const valores = [];

    if (usuario) {
        condiciones.push('usu_codigo = ?');
        valores.push(Number(usuario));
    }
    if (estado) {
        condiciones.push('not_estado = ?');
        valores.push(estado);
    }

    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    return db.prepare(`${SELECT_NOTIFICACION} ${where} ORDER BY not_fecha DESC, not_codigo DESC`).all(...valores);
}

function obtenerPorId(id) {
    const notificacion = db.prepare(`${SELECT_NOTIFICACION} WHERE not_codigo = ?`).get(id);
    if (!notificacion) {
        throw new HttpError(404, 'Notificación no encontrada');
    }
    return notificacion;
}

function crear({ mensaje, usuarioCodigo }) {
    const resultado = db
        .prepare(`INSERT INTO LAB_NOTIFICACIONES (not_mensaje, not_estado, usu_codigo) VALUES (?, 'N', ?)`)
        .run(mensaje, Number(usuarioCodigo));

    return obtenerPorId(resultado.lastInsertRowid);
}

function notificarAdministradores(mensaje) {
    const administradores = db.prepare("SELECT usu_codigo AS codigo FROM LAB_USUARIOS WHERE usu_rol = 'A'").all();
    for (const administrador of administradores) {
        crear({ mensaje, usuarioCodigo: administrador.codigo });
    }
}

function actualizar(id, { mensaje, estado }) {
    obtenerPorId(id);

    db.prepare(`
        UPDATE LAB_NOTIFICACIONES SET
            not_mensaje = COALESCE(?, not_mensaje),
            not_estado = COALESCE(?, not_estado)
        WHERE not_codigo = ?
    `).run(mensaje ?? null, estado ?? null, id);

    return obtenerPorId(id);
}

function marcarLeida(id) {
    obtenerPorId(id);
    db.prepare(`UPDATE LAB_NOTIFICACIONES SET not_estado = 'L' WHERE not_codigo = ?`).run(id);
    return obtenerPorId(id);
}

// Devuelve cuántas notificaciones se marcaron
function marcarTodasLeidas(usuarioCodigo) {
    const resultado = db
        .prepare(`UPDATE LAB_NOTIFICACIONES SET not_estado = 'L' WHERE usu_codigo = ? AND not_estado = 'N'`)
        .run(usuarioCodigo);
    return resultado.changes;
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_NOTIFICACIONES WHERE not_codigo = ?').run(id);
}

function contarNoLeidas(usuarioCodigo) {
    const { total } = db
        .prepare("SELECT COUNT(*) AS total FROM LAB_NOTIFICACIONES WHERE usu_codigo = ? AND not_estado = 'N'")
        .get(Number(usuarioCodigo));
    return { total };
}

export { obtenerTodas, obtenerPorId, crear, notificarAdministradores, actualizar, marcarLeida, marcarTodasLeidas, eliminar, contarNoLeidas };
