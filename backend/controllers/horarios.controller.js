import * as horariosService from '../services/horarios.service.js';
import { manejarError } from '../utils/errores.js';
import { obtenerId } from '../utils/validaciones.js';

// GET /api/horarios
function listar(req, res) {
    try {
        res.json(horariosService.obtenerTodos());
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/horarios/:id
function obtener(req, res) {
    try {
        res.json(horariosService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener };
