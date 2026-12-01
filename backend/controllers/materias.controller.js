import * as materiasService from '../services/materias.service.js';
import { manejarError } from '../utils/errores.js';

function listar(req, res) {
    try {
        res.json(materiasService.obtenerTodas());
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar };
