import * as bloqueosService from '../services/bloqueos.service.js';
import { manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion, validarEntero, validarFecha } from '../utils/validaciones.js';
import { TIPOS_BLOQUEO } from '../utils/constantes.js';

// GET /api/bloqueos?laboratorio=2&fecha=2026-12-02&tipo=M
function listar(req, res) {
    try {
        validarEntero(req.query.laboratorio, 'laboratorio', 1);
        validarFecha(req.query.fecha, 'fecha');
        validarOpcion(req.query.tipo, TIPOS_BLOQUEO, 'tipo');
        res.json(bloqueosService.obtenerTodos(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/bloqueos/:id
function obtener(req, res) {
    try {
        res.json(bloqueosService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

// POST /api/bloqueos
function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['fecha', 'tipo', 'motivo']);
        validarFecha(datos.fecha, 'fecha');
        validarOpcion(datos.tipo, TIPOS_BLOQUEO, 'tipo');
        validarEntero(datos.horarioCodigo ?? undefined, 'horarioCodigo', 1);
        validarEntero(datos.laboratorioCodigo ?? undefined, 'laboratorioCodigo', 1);

        res.status(201).json(bloqueosService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// DELETE /api/bloqueos/:id
function eliminar(req, res) {
    try {
        bloqueosService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, eliminar };