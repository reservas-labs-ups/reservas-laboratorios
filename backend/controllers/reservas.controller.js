import * as reservasService from '../services/reservas.service.js';
import { manejarError } from '../utils/errores.js';
import {
    obtenerId,
    validarRequeridos,
    validarOpcion,
    validarEntero,
    validarTexto,
    validarFecha,
} from '../utils/validaciones.js';
import { ESTADOS_RESERVA } from '../utils/constantes.js';
import { esAdmin, verificarPropietario } from '../utils/permisos.js';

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

function obtener(req, res) {
    try {
        const reserva = reservasService.obtenerPorId(obtenerId(req));
        verificarPropietario(req.usuario, reserva.usuarioCodigo);
        res.json(reserva);
    } catch (error) {
        manejarError(res, error);
    }
}

function prepararDatos(usuario, body) {
    const datos = { ...body };

    if (!esAdmin(usuario) || datos.usuarioCodigo === undefined) {
        datos.usuarioCodigo = usuario.codigo;
    }
    if (usuario.rol === 'D') {
        delete datos.equipoCodigo;
    }
    if (usuario.rol === 'E') {
        validarRequeridos(datos, ['equipoCodigo']);
        datos.cantidadEquipos = 1;
    }
    return datos;
}

function crear(req, res) {
    try {
        const datos = prepararDatos(req.usuario, req.body ?? {});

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
        validarTexto(datos.motivo, 'motivo', 3, 200);
        validarEntero(datos.horarioCodigo, 'horarioCodigo', 1);
        validarEntero(datos.usuarioCodigo, 'usuarioCodigo', 1);
        validarEntero(datos.materiaCodigo, 'materiaCodigo', 1);
        validarEntero(datos.laboratorioCodigo, 'laboratorioCodigo', 1);
        validarEntero(datos.equipoCodigo, 'equipoCodigo', 1);

        res.status(201).json(reservasService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function cancelar(req, res) {
    try {
        const id = obtenerId(req);
        verificarPropietario(req.usuario, reservasService.obtenerPorId(id).usuarioCodigo);
        res.json(reservasService.cancelar(id, req.usuario));
    } catch (error) {
        manejarError(res, error);
    }
}

function aprobar(req, res) {
    try {
        const datos = req.body ?? {};
        validarTexto(datos.mensaje || undefined, 'mensaje', 1, 300);
        res.json(reservasService.responderSolicitud(obtenerId(req), 'A', datos.mensaje));
    } catch (error) {
        manejarError(res, error);
    }
}

function rechazar(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['mensaje']);
        validarTexto(datos.mensaje, 'mensaje', 3, 300);
        res.json(reservasService.responderSolicitud(obtenerId(req), 'R', datos.mensaje));
    } catch (error) {
        manejarError(res, error);
    }
}

function eliminar(req, res) {
    try {
        reservasService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

function obtenerResumen(req, res) {
    try {
        res.json(reservasService.obtenerResumen());
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, cancelar, aprobar, rechazar, eliminar, obtenerResumen };
