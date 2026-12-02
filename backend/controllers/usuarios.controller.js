import * as usuariosService from '../services/usuarios.service.js';
import { HttpError, manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion, validarTexto } from '../utils/validaciones.js';
import { ROLES } from '../utils/constantes.js';

function validarDatos(datos) {
    if (datos.cedula !== undefined && !/^\d{10}$/.test(datos.cedula)) {
        throw new HttpError(400, 'La cédula debe tener 10 dígitos');
    }
    validarTexto(datos.nombre, 'nombre', 3, 100);
    validarTexto(datos.username, 'username', 3, 30);
    validarTexto(datos.contrasenia, 'contrasenia', 8, 72);
    validarOpcion(datos.rol, ROLES, 'rol');
}

function listar(req, res) {
    try {
        validarOpcion(req.query.rol, ROLES, 'rol');
        res.json(usuariosService.obtenerTodos(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

function obtener(req, res) {
    try {
        res.json(usuariosService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['cedula', 'nombre', 'username', 'contrasenia', 'rol']);
        validarDatos(datos);
        res.status(201).json(usuariosService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function actualizar(req, res) {
    try {
        const datos = { ...(req.body ?? {}) };
        if (!datos.contrasenia) delete datos.contrasenia;
        validarDatos(datos);

        const id = obtenerId(req);
        if (id === req.usuario.codigo && datos.rol && datos.rol !== 'A') {
            throw new HttpError(400, 'No puede quitarse su propio rol de administrador');
        }

        res.json(usuariosService.actualizar(id, datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function eliminar(req, res) {
    try {
        const id = obtenerId(req);
        if (id === req.usuario.codigo) {
            throw new HttpError(400, 'No puede eliminar su propio usuario');
        }
        usuariosService.eliminar(id);
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, actualizar, eliminar };
