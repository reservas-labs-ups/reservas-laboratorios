import * as notificacionesService from '../services/notificaciones.service.js';
import { manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion, validarEntero } from '../utils/validaciones.js';
import { ESTADOS_NOTIFICACION } from '../utils/constantes.js';

// GET /api/notificaciones?usuario=3&estado=N
function listar(req, res) {
    try {
        validarEntero(req.query.usuario, 'usuario', 1);
        validarOpcion(req.query.estado, ESTADOS_NOTIFICACION, 'estado');
        res.json(notificacionesService.obtenerTodas(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/notificaciones/:id
function obtener(req, res) {
    try {
        res.json(notificacionesService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

// POST /api/notificaciones
function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['mensaje', 'usuarioCodigo']);
        validarEntero(datos.usuarioCodigo, 'usuarioCodigo', 1);

        res.status(201).json(notificacionesService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// PUT /api/notificaciones/:id
function actualizar(req, res) {
    try {
        const datos = req.body ?? {};
        validarOpcion(datos.estado, ESTADOS_NOTIFICACION, 'estado');

        res.json(notificacionesService.actualizar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// PATCH /api/notificaciones/:id/leida
function marcarLeida(req, res) {
    try {
        res.json(notificacionesService.marcarLeida(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

// PATCH /api/notificaciones/usuario/:usuarioId/leidas
function marcarTodasLeidas(req, res) {
    try {
        const actualizadas = notificacionesService.marcarTodasLeidas(obtenerId(req, 'usuarioId'));
        res.json({ actualizadas });
    } catch (error) {
        manejarError(res, error);
    }
}

// DELETE /api/notificaciones/:id
function eliminar(req, res) {
    try {
        notificacionesService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, actualizar, marcarLeida, marcarTodasLeidas, eliminar };
