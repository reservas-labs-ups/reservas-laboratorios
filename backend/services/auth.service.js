import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/auth.config.js';


const CREDENCIALES_INVALIDAS = 'Usuario o contraseña incorrectos';

function login(username, contrasenia) {
    const fila = db
        .prepare(`
            SELECT usu_codigo, usu_nombre, usu_username, usu_contrasenia, usu_rol
            FROM LAB_USUARIOS
            WHERE usu_username = ?
        `)
        .get(username);

    if (!fila || !bcrypt.compareSync(contrasenia, fila.usu_contrasenia)) {
        throw new HttpError(401, CREDENCIALES_INVALIDAS);
    }

    const usuario = {
        codigo: fila.usu_codigo,
        nombre: fila.usu_nombre,
        username: fila.usu_username,
        rol: fila.usu_rol,
    };

    const token = jwt.sign({ codigo: usuario.codigo, rol: usuario.rol }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
    });

    return { token, usuario };
}

function verificarToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch {
        throw new HttpError(401, 'Sesión inválida o expirada, vuelva a iniciar sesión');
    }
}

export { login, verificarToken };
