import * as usuariosService from '../services/usuarios.service.js';
import { manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion } from '../utils/validaciones.js';
import { ROLES } from '../utils/constantes.js';

// GET /api/usuarios?rol=E
function listar(req, res) {
    try {
        validarOpcion(req.query.rol, ROLES, 'rol');
        res.json(usuariosService.obtenerTodos(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/usuarios/:id
function obtener(req, res) {
    try {
        res.json(usuariosService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

// POST /api/usuarios
function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['cedula', 'nombre', 'username', 'contrasenia', 'rol']);
        validarOpcion(datos.rol, ROLES, 'rol');

        res.status(201).json(usuariosService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// PUT /api/usuarios/:id 
function actualizar(req, res) {
    try {
        const datos = req.body ?? {};
        validarOpcion(datos.rol, ROLES, 'rol');

        res.json(usuariosService.actualizar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// DELETE /api/usuarios/:id
function eliminar(req, res) {
    try {
        usuariosService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, actualizar, eliminar };
