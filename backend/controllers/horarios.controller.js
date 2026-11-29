import * as horariosService from '../services/horarios.service.js';
import { manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion, validarEntero } from '../utils/validaciones.js';
import { TIPOS_HORARIO } from '../utils/constantes.js';

// GET /api/horarios?tipo=L
function listar(req, res) {
    try {
        validarOpcion(req.query.tipo, TIPOS_HORARIO, 'tipo');
        res.json(horariosService.obtenerTodos(req.query));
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
        validarOpcion(datos.tipo, TIPOS_HORARIO, 'tipo');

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
        validarOpcion(datos.tipo, TIPOS_HORARIO, 'tipo');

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