import * as laboratoriosService from '../services/laboratorios.service.js';
import { manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion, validarEntero, validarFecha } from '../utils/validaciones.js';
import { ESTADOS_LABORATORIO } from '../utils/constantes.js';
import * as disponibilidadService from '../services/disponibilidad.service.js';

// GET /api/laboratorios?estado=D
function listar(req, res) {
    try {
        validarOpcion(req.query.estado, ESTADOS_LABORATORIO, 'estado');
        res.json(laboratoriosService.obtenerTodos(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/laboratorios/:id
function obtener(req, res) {
    try {
        res.json(laboratoriosService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

// POST /api/laboratorios
function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['nombre', 'ubicacion', 'capacidad', 'software']);        validarEntero(datos.capacidad, 'capacidad', 1);
        validarOpcion(datos.estado, ESTADOS_LABORATORIO, 'estado');

        res.status(201).json(laboratoriosService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// PUT /api/laboratorios/:id
function actualizar(req, res) {
    try {
        const datos = req.body ?? {};
        validarEntero(datos.capacidad, 'capacidad', 1);
        validarOpcion(datos.estado, ESTADOS_LABORATORIO, 'estado');

        res.json(laboratoriosService.actualizar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

// DELETE /api/laboratorios/:id
function eliminar(req, res) {
    try {
        laboratoriosService.eliminar(obtenerId(req));
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/laboratorios/:id/disponibilidad?semana=2026-12-07
function disponibilidad(req, res) {
    try {
        validarRequeridos(req.query, ['semana']);
        validarFecha(req.query.semana, 'semana');
        res.json(disponibilidadService.disponibilidadSemanal(obtenerId(req), req.query.semana, req.usuario));
    } catch (error) {
        manejarError(res, error);
    }
}

// POST /api/laboratorios/:id/foto
function actualizarFoto(req, res) {
    try {
        res.json(laboratoriosService.actualizar(obtenerId(req), { foto: `/uploads/${req.file.filename}` }));
    } catch (error) {
        manejarError(res, error);
    }
}
export { listar, obtener, crear, actualizar, eliminar, disponibilidad, actualizarFoto };
