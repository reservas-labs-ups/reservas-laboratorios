import * as authService from '../services/auth.service.js';
import { manejarError } from '../utils/errores.js';
import { validarRequeridos } from '../utils/validaciones.js';

function login(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['username', 'contrasenia']);

        res.json(authService.login(datos.username.trim(), datos.contrasenia));
    } catch (error) {
        manejarError(res, error);
    }
}

function perfil(req, res) {
    res.json(req.usuario);
}

export { login, perfil };
