import * as equiposService from '../services/equipos.service.js';
import { manejarError } from '../utils/errores.js';
import {
    obtenerId,
    validarRequeridos,
    validarOpcion,
    validarEntero,
    validarTexto,
    validarFecha,
} from '../utils/validaciones.js';
import { ESTADOS_EQUIPO } from '../utils/constantes.js';

function validarDatos(datos) {
    validarTexto(datos.inventario, 'inventario', 1, 30);
    validarTexto(datos.tipo, 'tipo', 1, 100);
    validarEntero(datos.laboratorioCodigo, 'laboratorioCodigo', 1);
    validarOpcion(datos.estado, ESTADOS_EQUIPO, 'estado');
}

function listar(req, res) {
    try {
        validarEntero(req.query.laboratorio, 'laboratorio', 1);
        validarOpcion(req.query.estado, ESTADOS_EQUIPO, 'estado');
        res.json(equiposService.obtenerTodos(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

function listarDisponibles(req, res) {
    try {
        validarRequeridos(req.query, ['laboratorio', 'dia', 'horario']);
        validarEntero(req.query.laboratorio, 'laboratorio', 1);
        validarEntero(req.query.horario, 'horario', 1);
        validarFecha(req.query.dia, 'dia');
        res.json(equiposService.obtenerDisponibles(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

function obtener(req, res) {
    try {
        res.json(equiposService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['inventario', 'tipo', 'laboratorioCodigo']);
        validarDatos(datos);
        res.status(201).json(equiposService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function actualizar(req, res) {
    try {
        const datos = req.body ?? {};
        validarDatos(datos);
        res.json(equiposService.actualizar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function eliminar(req, res) {
    try {
        equiposService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, listarDisponibles, obtener, crear, actualizar, eliminar };
