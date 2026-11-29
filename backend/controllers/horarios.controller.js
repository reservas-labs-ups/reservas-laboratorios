import * as horariosService from '../services/horarios.service.js';
import { manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarEntero } from '../utils/validaciones.js';

// GET /api/horarios
function listar(req, res) {
    try {
        res.json(horariosService.obtenerTodos());
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/horarios/:id
function obtener(req, res) {
    try {
        res.json(horariosService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

// POST /api/horarios
function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['horaInicio', 'horaFinal']);
        validarEntero(datos.horaInicio, 'horaInicio');
        validarEntero(datos.horaFinal, 'horaFinal');

        res.status(201).json(horariosService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// PUT /api/horarios/:id
function actualizar(req, res) {
    try {
        const datos = req.body ?? {};
        validarEntero(datos.horaInicio, 'horaInicio');
        validarEntero(datos.horaFinal, 'horaFinal');

        res.json(horariosService.actualizar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// DELETE /api/horarios/:id
function eliminar(req, res) {
    try {
        horariosService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, actualizar, eliminar };