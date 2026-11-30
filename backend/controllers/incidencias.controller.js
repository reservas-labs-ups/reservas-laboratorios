import * as incidenciasService from '../services/incidencias.service.js';
import { manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion, validarEntero } from '../utils/validaciones.js';
import { PRIORIDADES_INCIDENCIA, ESTADOS_INCIDENCIA } from '../utils/constantes.js';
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
        validarEntero(datos.equipoCodigo, 'equipoCodigo', 1);
        validarOpcion(datos.prioridad, PRIORIDADES_INCIDENCIA, 'prioridad');

        datos.usuarioCodigo = req.usuario.codigo;

        res.status(201).json(incidenciasService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear };