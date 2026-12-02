import * as incidenciasService from '../services/incidencias.service.js';
import { HttpError, manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion, validarEntero, validarTexto } from '../utils/validaciones.js';
import { PRIORIDADES_INCIDENCIA, ESTADOS_INCIDENCIA, ESTADOS_EQUIPO } from '../utils/constantes.js';
import { esAdmin, verificarPropietario } from '../utils/permisos.js';

// GET /api/incidencias?estado=P&prioridad=A
function listar(req, res) {
    try {
        validarOpcion(req.query.estado, ESTADOS_INCIDENCIA, 'estado');
        validarOpcion(req.query.prioridad, PRIORIDADES_INCIDENCIA, 'prioridad');

        const filtros = esAdmin(req.usuario) ? req.query : { ...req.query, usuario: req.usuario.codigo };
        res.json(incidenciasService.obtenerTodas(filtros));
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/incidencias/:id
function obtener(req, res) {
    try {
        const incidencia = incidenciasService.obtenerPorId(obtenerId(req));
        verificarPropietario(req.usuario, incidencia.usuarioCodigo);
        res.json(incidencia);
    } catch (error) {
        manejarError(res, error);
    }
}

// POST /api/incidencias
function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['descripcion', 'equipoCodigo']);
        validarTexto(datos.descripcion, 'descripcion', 5, 300);
        validarEntero(datos.equipoCodigo, 'equipoCodigo', 1);
        validarOpcion(datos.prioridad, PRIORIDADES_INCIDENCIA, 'prioridad');

        datos.usuarioCodigo = req.usuario.codigo;

        res.status(201).json(incidenciasService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// PATCH /api/incidencias/:id
function gestionar(req, res) {
    try {
        const datos = req.body ?? {};
        if (!datos.estado && !datos.estadoEquipo) {
            throw new HttpError(400, 'Debe enviar estado o estadoEquipo');
        }
        validarOpcion(datos.estado, ESTADOS_INCIDENCIA, 'estado');
        validarOpcion(datos.estadoEquipo, ESTADOS_EQUIPO, 'estadoEquipo');

        res.json(incidenciasService.gestionar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function actualizar(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['descripcion', 'equipoCodigo', 'prioridad']);
        validarTexto(datos.descripcion, 'descripcion', 5, 300);
        validarEntero(datos.equipoCodigo, 'equipoCodigo', 1);
        validarOpcion(datos.prioridad, PRIORIDADES_INCIDENCIA, 'prioridad');
        res.json(incidenciasService.actualizar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function eliminar(req, res) {
    try {
        incidenciasService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, gestionar, actualizar, eliminar };
