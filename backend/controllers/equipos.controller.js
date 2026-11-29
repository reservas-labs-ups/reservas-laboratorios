import * as equiposService from '../services/equipos.service.js';
import { manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion, validarEntero } from '../utils/validaciones.js';
import { ESTADOS_EQUIPO } from '../utils/constantes.js';

// GET /api/equipos?laboratorio=1&estado=D
function listar(req, res) {
    try {
        validarEntero(req.query.laboratorio, 'laboratorio', 1);
        validarOpcion(req.query.estado, ESTADOS_EQUIPO, 'estado');
        res.json(equiposService.obtenerTodos(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/equipos/:id
function obtener(req, res) {
    try {
        res.json(equiposService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

// POST /api/equipos
function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['tipo', 'laboratorioCodigo']);
        validarEntero(datos.laboratorioCodigo, 'laboratorioCodigo', 1);
        validarOpcion(datos.estado, ESTADOS_EQUIPO, 'estado');

        res.status(201).json(equiposService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// PUT /api/equipos/:id
function actualizar(req, res) {
    try {
        const datos = req.body ?? {};
        validarEntero(datos.laboratorioCodigo, 'laboratorioCodigo', 1);
        validarOpcion(datos.estado, ESTADOS_EQUIPO, 'estado');

        res.json(equiposService.actualizar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// DELETE /api/equipos/:id
function eliminar(req, res) {
    try {
        equiposService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, actualizar, eliminar };