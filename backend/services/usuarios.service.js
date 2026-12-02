import bcrypt from 'bcryptjs';
import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';

const SELECT_USUARIO = `
    SELECT
        usu_codigo AS codigo,
        usu_cedula AS cedula,
        usu_nombre AS nombre,
        usu_username AS username,
        usu_rol AS rol
    FROM LAB_USUARIOS
`;

const SALT_ROUNDS = 10;

function obtenerTodos({ rol } = {}) {
    if (rol) {
        return db.prepare(`${SELECT_USUARIO} WHERE usu_rol = ? ORDER BY usu_nombre`).all(rol);
    }
    return db.prepare(`${SELECT_USUARIO} ORDER BY usu_nombre`).all();
}

function obtenerPorId(id) {
    const usuario = db.prepare(`${SELECT_USUARIO} WHERE usu_codigo = ?`).get(id);
    if (!usuario) {
        throw new HttpError(404, 'Usuario no encontrado');
    }
    return usuario;
}

function verificarDuplicados({ username, cedula }, idExcluido = 0) {
    if (username) {
        const existe = db
            .prepare('SELECT 1 FROM LAB_USUARIOS WHERE usu_username = ? AND usu_codigo <> ?')
            .get(username, idExcluido);
        if (existe) throw new HttpError(409, 'El nombre de usuario ya está registrado');
    }
    if (cedula) {
        const existe = db
            .prepare('SELECT 1 FROM LAB_USUARIOS WHERE usu_cedula = ? AND usu_codigo <> ?')
            .get(cedula, idExcluido);
        if (existe) throw new HttpError(409, 'La cédula ya está registrada');
    }
}

function crear({ cedula, nombre, username, contrasenia, rol }) {
    verificarDuplicados({ username, cedula });

    const hash = bcrypt.hashSync(contrasenia, SALT_ROUNDS);

    const resultado = db
        .prepare(`
            INSERT INTO LAB_USUARIOS (usu_cedula, usu_nombre, usu_username, usu_contrasenia, usu_rol)
            VALUES (?, ?, ?, ?, ?)
        `)
        .run(cedula, nombre.trim(), username.trim(), hash, rol);

    return obtenerPorId(resultado.lastInsertRowid);
}

function actualizar(id, { cedula, nombre, username, contrasenia, rol }) {
    obtenerPorId(id);
    verificarDuplicados({ username, cedula }, id);

    const hash = contrasenia ? bcrypt.hashSync(contrasenia, SALT_ROUNDS) : null;

    db.prepare(`
        UPDATE LAB_USUARIOS SET
            usu_cedula = COALESCE(?, usu_cedula),
            usu_nombre = COALESCE(?, usu_nombre),
            usu_username = COALESCE(?, usu_username),
            usu_contrasenia = COALESCE(?, usu_contrasenia),
            usu_rol = COALESCE(?, usu_rol)
        WHERE usu_codigo = ?
    `).run(cedula ?? null, nombre?.trim() ?? null, username?.trim() ?? null, hash, rol ?? null, id);

    return obtenerPorId(id);
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_USUARIOS WHERE usu_codigo = ?').run(id);
}

export { obtenerTodos, obtenerPorId, crear, actualizar, eliminar };
