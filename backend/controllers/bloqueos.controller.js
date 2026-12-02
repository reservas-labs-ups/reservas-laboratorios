import * as bloqueosService from '../services/bloqueos.service.js';
import { HttpError, manejarError } from '../utils/errores.js';
import { obtenerId, validarRequeridos, validarOpcion, validarEntero, validarTexto, validarFecha } from '../utils/validaciones.js';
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
        if (req.usuario.rol === 'D') {
            if (datos.tipo !== 'C') {
                throw new HttpError(403, 'Los docentes solo pueden registrar clases fijas');
            }
            validarRequeridos(datos, ['fecha', 'tipo', 'motivo', 'horarioCodigo', 'laboratorioCodigo']);
        }
        validarRequeridos(datos, ['fecha', 'tipo', 'motivo']);
        validarTexto(datos.motivo, 'motivo', 3, 200);
        validarFecha(datos.fecha, 'fecha');
        validarOpcion(datos.tipo, TIPOS_BLOQUEO, 'tipo');
        validarEntero(datos.horarioCodigo ?? undefined, 'horarioCodigo', 1);
        validarEntero(datos.laboratorioCodigo ?? undefined, 'laboratorioCodigo', 1);
        if (req.usuario.rol === 'D' && (!datos.horarioCodigo || !datos.laboratorioCodigo)) {
            throw new HttpError(400, 'Una clase fija debe indicar laboratorio y franja horaria');
        }

        const bloqueo = req.usuario.rol === 'D'
            ? bloqueosService.crearClaseFija(datos, req.usuario)
            : bloqueosService.crear(datos);
        res.status(201).json(bloqueo);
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
