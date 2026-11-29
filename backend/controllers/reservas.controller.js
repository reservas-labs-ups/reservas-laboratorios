import * as reservasService from '../services/reservas.service.js';
import { manejarError } from '../utils/errores.js';
import {
    obtenerId,
    validarRequeridos,
    validarOpcion,
    validarEntero,
    validarFecha,
} from '../utils/validaciones.js';
import { ESTADOS_RESERVA } from '../utils/constantes.js';

function listar(req, res) {
    try {
        validarEntero(req.query.usuario, 'usuario', 1);
        validarEntero(req.query.laboratorio, 'laboratorio', 1);
        validarOpcion(req.query.estado, ESTADOS_RESERVA, 'estado');
        validarFecha(req.query.dia, 'dia');
        res.json(reservasService.obtenerTodas(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/reservas/:id
function obtener(req, res) {
    try {
        res.json(reservasService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

// POST /api/reservas
function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, [
            'cantidadEquipos',
            'dia',
            'motivo',
            'horarioCodigo',
            'usuarioCodigo',
            'materiaCodigo',
            'laboratorioCodigo',
        ]);
        validarEntero(datos.cantidadEquipos, 'cantidadEquipos', 1);
        validarFecha(datos.dia, 'dia');
        validarEntero(datos.horarioCodigo, 'horarioCodigo', 1);
        validarEntero(datos.usuarioCodigo, 'usuarioCodigo', 1);
        validarEntero(datos.materiaCodigo, 'materiaCodigo', 1);
        validarEntero(datos.laboratorioCodigo, 'laboratorioCodigo', 1);

        res.status(201).json(reservasService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// PUT /api/reservas/:id
function actualizar(req, res) {
    try {
        const datos = req.body ?? {};
        validarEntero(datos.cantidadEquipos, 'cantidadEquipos', 1);
        validarFecha(datos.dia, 'dia');
        validarEntero(datos.horarioCodigo, 'horarioCodigo', 1);
        validarEntero(datos.materiaCodigo, 'materiaCodigo', 1);
        validarEntero(datos.laboratorioCodigo, 'laboratorioCodigo', 1);

        res.json(reservasService.actualizar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// PATCH /api/reservas/:id/estado   
function cambiarEstado(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['estado']);
        validarOpcion(datos.estado, ESTADOS_RESERVA, 'estado');

        res.json(reservasService.cambiarEstado(obtenerId(req), datos.estado));
    } catch (error) {
        manejarError(res, error);
    }
}

// DELETE /api/reservas/:id
function eliminar(req, res) {
    try {
        reservasService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, actualizar, cambiarEstado, eliminar };
