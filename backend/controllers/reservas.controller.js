import * as reservasService from '../services/reservas.service.js';
import { HttpError, manejarError } from '../utils/errores.js';
import {
    obtenerId,
    validarRequeridos,
    validarOpcion,
    validarEntero,
    validarFecha,
} from '../utils/validaciones.js';
import { ESTADOS_RESERVA } from '../utils/constantes.js';
import { esAdmin, verificarPropietario } from '../utils/permisos.js';
import { validarCancelable } from '../services/reglasReservas.service.js';

function listar(req, res) {
    try {
        validarEntero(req.query.usuario, 'usuario', 1);
        validarEntero(req.query.laboratorio, 'laboratorio', 1);
        validarOpcion(req.query.estado, ESTADOS_RESERVA, 'estado');
        validarFecha(req.query.dia, 'dia');

        const filtros = esAdmin(req.usuario) ? req.query : { ...req.query, usuario: req.usuario.codigo };
        res.json(reservasService.obtenerTodas(filtros));
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/reservas/:id
function obtener(req, res) {
    try {
        const reserva = reservasService.obtenerPorId(obtenerId(req));
        verificarPropietario(req.usuario, reserva.usuarioCodigo);
        res.json(reserva);
    } catch (error) {
        manejarError(res, error);
    }
}

// POST /api/reservas
function crear(req, res) {
    try {
        const datos = { ...(req.body ?? {}) };
        if (!esAdmin(req.usuario) || datos.usuarioCodigo === undefined) {
            datos.usuarioCodigo = req.usuario.codigo;
        }

        if (req.usuario.rol === 'D') {
            delete datos.equipoCodigo;
        }

        if (req.usuario.rol === 'E') {
            validarRequeridos(datos, ['equipoCodigo']);
            validarEntero(datos.equipoCodigo, 'equipoCodigo', 1);
            datos.cantidadEquipos = 1;
        }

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

        const id = obtenerId(req);
        verificarPropietario(req.usuario, reservasService.obtenerPorId(id).usuarioCodigo);
        res.json(reservasService.actualizar(id, datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function validarCancelable(reserva) {
    if (!['P', 'A'].includes(reserva.estado)) {
        throw new HttpError(400, 'Solo se pueden cancelar reservas pendientes o aprobadas');
    }
    const hora = String(reserva.horaInicio).padStart(2, '0');
    const inicio = new Date(`${reserva.dia}T${hora}:00:00`);
    if (inicio <= new Date()) {
        throw new HttpError(400, 'Solo se pueden cancelar reservas que aún no inician');
    }
}

// PATCH /api/reservas/:id/estado   
function cambiarEstado(req, res) {
    try {

        const datos = { ...(req.body ?? {}) };
        if (!esAdmin(req.usuario) || datos.usuarioCodigo === undefined) {
            datos.usuarioCodigo = req.usuario.codigo;
        }

        validarRequeridos(datos, ['estado']);
        validarOpcion(datos.estado, ESTADOS_RESERVA, 'estado');

        const id = obtenerId(req);
        const reserva = reservasService.obtenerPorId(id);
        verificarPropietario(req.usuario, reserva.usuarioCodigo);

        if (!esAdmin(req.usuario) && datos.estado !== 'C') {
            throw new HttpError(403, 'Solo el administrador puede aprobar, rechazar o finalizar reservas');
        }

        if (datos.estado === 'C') {
            validarCancelable(reserva);
        }

        res.json(reservasService.cambiarEstado(id, datos.estado));
    } catch (error) {
        manejarError(res, error);
    }
}

// PATCH /api/reservas/:id/aprobar
function aprobar(req, res) {
    try {
        res.json(reservasService.responderSolicitud(obtenerId(req), 'A', req.body?.mensaje));
    } catch (error) {
        manejarError(res, error);
    }
}

// PATCH /api/reservas/:id/rechazar
function rechazar(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['mensaje']);
        res.json(reservasService.responderSolicitud(obtenerId(req), 'R', datos.mensaje));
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

export { listar, obtener, crear, actualizar, cambiarEstado, aprobar, rechazar, eliminar };