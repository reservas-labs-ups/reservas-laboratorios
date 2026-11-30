import { HttpError, manejarError } from '../utils/errores.js';

function rutaNoEncontrada(req, res) {
    manejarError(res, new HttpError(404, `No existe la ruta ${req.method} ${req.originalUrl}`));
}

function manejadorErrores(error, req, res, next) {
    if (error.type === 'entity.parse.failed') {
        return manejarError(res, new HttpError(400, 'El cuerpo de la petición no es un JSON válido'));
    }
    manejarError(res, error);
}

export { rutaNoEncontrada, manejadorErrores };