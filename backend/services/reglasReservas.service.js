import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import * as laboratoriosService from './laboratorios.service.js';
import * as horariosService from './horarios.service.js';

const ESTADOS_ACTIVOS = "('P', 'A')";

function obtenerContexto(datos) {
    return {
        dia: datos.dia,
        usuarioCodigo: Number(datos.usuarioCodigo),
        laboratorioCodigo: Number(datos.laboratorioCodigo),
        horarioCodigo: Number(datos.horarioCodigo),
        equipoCodigo: datos.equipoCodigo ? Number(datos.equipoCodigo) : null,
        laboratorio: laboratoriosService.obtenerPorId(Number(datos.laboratorioCodigo)),
        horario: horariosService.obtenerPorId(Number(datos.horarioCodigo)),
        excluirId: datos.excluirId ?? 0,
    };
}

function validarNoPasada({ dia, horario }) {
    const hora = String(horario.horaInicio).padStart(2, '0');
    const inicio = new Date(`${dia}T${hora}:00:00`);
    if (inicio <= new Date()) {
        throw new HttpError(400, 'No se puede reservar en una fecha u hora que ya pasó');
    }
}

const reglas = [validarNoPasada];

function validarReserva(datos) {
    const contexto = obtenerContexto(datos);
    for (const regla of reglas) {
        regla(contexto);
    }
}

export { validarReserva };