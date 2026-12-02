import * as horariosService from '../services/horarios.service.js';
import { HttpError, manejarError } from '../utils/errores.js';
import { obtenerId, validarEntero, validarRequeridos } from '../utils/validaciones.js';

function validarHoras(datos) {
    validarEntero(datos.horaInicio, 'horaInicio', 0);
    validarEntero(datos.horaFinal, 'horaFinal', 1);
    if (Number(datos.horaInicio) > 23 || Number(datos.horaFinal) > 24) {
        throw new HttpError(400, 'Las horas deben estar entre 0 y 24');
    }
}

function listar(req, res) {
    try {
        validarEntero(req.query.laboratorio, 'laboratorio', 1);
        res.json(horariosService.obtenerTodos(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

function obtener(req, res) {
    try {
        res.json(horariosService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['horaInicio', 'horaFinal']);
        validarHoras(datos);
        res.status(201).json(horariosService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function actualizar(req, res) {
    try {
        const datos = req.body ?? {};
        validarHoras(datos);
        res.json(horariosService.actualizar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function eliminar(req, res) {
    try {
        horariosService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, actualizar, eliminar };
