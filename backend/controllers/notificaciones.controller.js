import * as notificacionesService from '../services/notificaciones.service.js';
import { manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion, validarEntero } from '../utils/validaciones.js';
import { ESTADOS_NOTIFICACION } from '../utils/constantes.js';
import { esAdmin, verificarPropietario } from '../utils/permisos.js';

// GET /api/notificaciones?usuario=3&estado=N
function listar(req, res) {
    try {
        validarEntero(req.query.usuario, 'usuario', 1);
        validarOpcion(req.query.estado, ESTADOS_NOTIFICACION, 'estado');

        // Docentes y estudiantes solo ven su bandeja, aunque envíen otro ?usuario=
        const filtros = esAdmin(req.usuario) ? req.query : { ...req.query, usuario: req.usuario.codigo };
        res.json(notificacionesService.obtenerTodas(filtros));
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/notificaciones/:id
function obtener(req, res) {
    try {
        const notificacion = notificacionesService.obtenerPorId(obtenerId(req));
        verificarPropietario(req.usuario, notificacion.usuarioCodigo);
        res.json(notificacion);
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
        const id = obtenerId(req);
        verificarPropietario(req.usuario, notificacionesService.obtenerPorId(id).usuarioCodigo);
        res.json(notificacionesService.marcarLeida(id));
    } catch (error) {
        manejarError(res, error);
    }
}

// PATCH /api/notificaciones/usuario/:usuarioId/leidas
function marcarTodasLeidas(req, res) {
    try {
        const usuarioId = obtenerId(req, 'usuarioId');
        verificarPropietario(req.usuario, usuarioId);
        const actualizadas = notificacionesService.marcarTodasLeidas(usuarioId);
        res.json({ actualizadas });
    } catch (error) {
        manejarError(res, error);
    }
}

// DELETE /api/notificaciones/:id
function eliminar(req, res) {
    try {
        const id = obtenerId(req);
        verificarPropietario(req.usuario, notificacionesService.obtenerPorId(id).usuarioCodigo);
        notificacionesService.eliminar(id);
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/notificaciones/no-leidas
function contarNoLeidas(req, res) {
    try {
        res.json(notificacionesService.contarNoLeidas(req.usuario.codigo));
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, actualizar, marcarLeida, marcarTodasLeidas, eliminar, contarNoLeidas };
