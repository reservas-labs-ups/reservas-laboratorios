import * as reportesService from '../services/reportes.service.js';
import { HttpError, manejarError } from '../utils/errores.js';
import { validarRequeridos, validarFecha, validarEntero } from '../utils/validaciones.js';

// GET /api/reportes/ocupacion?desde=2026-11-01&hasta=2026-11-30
function ocupacion(req, res) {
    try {
        const { desde, hasta } = req.query;
        validarRequeridos(req.query, ['desde', 'hasta']);
        validarFecha(desde, 'desde');
        validarFecha(hasta, 'hasta');
        if (desde > hasta) {
            throw new HttpError(400, 'La fecha desde no puede ser mayor que la fecha hasta');
        }

        res.json(reportesService.ocupacionPorLaboratorio(desde, hasta));
    } catch (error) {
        manejarError(res, error);
    }
}

// GET /api/reportes/equipos-incidencias?limite=5
function equiposIncidencias(req, res) {
    try {
        validarEntero(req.query.limite, 'limite', 1);
        res.json(reportesService.equiposConMasIncidencias(req.query.limite ?? 5));
    } catch (error) {
        manejarError(res, error);
    }
}

export { ocupacion, equiposIncidencias };