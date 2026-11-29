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

function validarLaboratorioDisponible({ laboratorio }) {
    if (laboratorio.estado === 'M') {
        throw new HttpError(409, 'El laboratorio está en mantenimiento');
    }
}

function validarSinBloqueo({ dia, laboratorioCodigo, horarioCodigo }) {
    const bloqueo = db
        .prepare(`
            SELECT blo_motivo AS motivo
            FROM LAB_BLOQUEOS
            WHERE blo_fecha = ?
              AND (lab_codigo = ? OR lab_codigo IS NULL)
              AND (hor_codigo = ? OR hor_codigo IS NULL)
        `)
        .get(dia, laboratorioCodigo, horarioCodigo);

    if (bloqueo) {
        throw new HttpError(409, `La franja está bloqueada: ${bloqueo.motivo}`);
    }
}
const reglas = [validarNoPasada, validarLaboratorioDisponible, validarSinBloqueo];

function validarReserva(datos) {
    const contexto = obtenerContexto(datos);
    for (const regla of reglas) {
        regla(contexto);
    }
}

export { validarReserva };