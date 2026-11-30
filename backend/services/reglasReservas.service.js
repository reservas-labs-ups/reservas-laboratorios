import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import * as laboratoriosService from './laboratorios.service.js';
import * as horariosService from './horarios.service.js';
import * as equiposService from './equipos.service.js';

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

function existeReservaActiva({ dia, horarioCodigo, excluirId }, condicion, valor) {
    return db
        .prepare(`
            SELECT 1 FROM LAB_RESERVAS
            WHERE res_dia = ? AND hor_codigo = ?
              AND res_estado IN ${ESTADOS_ACTIVOS}
              AND res_codigo <> ?
              AND ${condicion}
        `)
        .get(dia, horarioCodigo, excluirId, ...(valor !== undefined ? [valor] : []));
}

// cruces en laboratorio completo - equipo - usuario
function validarSinCruces(contexto) {
    const { equipoCodigo, laboratorioCodigo, usuarioCodigo } = contexto;

    if (!equipoCodigo && existeReservaActiva(contexto, 'equ_codigo IS NULL AND lab_codigo = ?', laboratorioCodigo)) {
        throw new HttpError(409, 'El laboratorio ya tiene una reserva de laboratorio completo en esa franja');
    }

    if (equipoCodigo && existeReservaActiva(contexto, 'equ_codigo = ?', equipoCodigo)) {
        throw new HttpError(409, 'El equipo ya está reservado en esa franja');
    }

    if (existeReservaActiva(contexto, 'usu_codigo = ?', usuarioCodigo)) {
        throw new HttpError(409, 'Ya tiene otra reserva en esa misma franja');
    }
}

function validarCapacidad({ dia, horarioCodigo, laboratorioCodigo, equipoCodigo, laboratorio, excluirId }) {
    if (!equipoCodigo) return;

    const { ocupados } = db
        .prepare(`
            SELECT COUNT(*) AS ocupados FROM LAB_RESERVAS
            WHERE res_dia = ? AND hor_codigo = ? AND lab_codigo = ?
              AND equ_codigo IS NOT NULL
              AND res_estado IN ${ESTADOS_ACTIVOS}
              AND res_codigo <> ?
        `)
        .get(dia, horarioCodigo, laboratorioCodigo, excluirId);

    if (ocupados >= laboratorio.capacidad) {
        throw new HttpError(409, 'Sin cupo: el laboratorio ya está lleno en esa franja');
    }
}

function validarEquipoDelLaboratorio({ equipoCodigo, laboratorioCodigo }) {
    if (!equipoCodigo) return;

    const equipo = equiposService.obtenerPorId(equipoCodigo);
    if (equipo.laboratorioCodigo !== laboratorioCodigo) {
        throw new HttpError(400, 'El equipo no pertenece a ese laboratorio');
    }
}

function validarSinLaboratorioCompletoAprobado({ dia, horarioCodigo, laboratorioCodigo, equipoCodigo, excluirId }) {
    if (!equipoCodigo) return;

    const existe = db
        .prepare(`
            SELECT 1 FROM LAB_RESERVAS
            WHERE res_dia = ? AND hor_codigo = ? AND lab_codigo = ?
              AND equ_codigo IS NULL AND res_estado = 'A'
              AND res_codigo <> ?
        `)
        .get(dia, horarioCodigo, laboratorioCodigo, excluirId);

    if (existe) {
        throw new HttpError(409, 'El laboratorio está reservado completo por un docente en esa franja');
    }
}

function validarCancelable(reserva) {
    if (!['P', 'A'].includes(reserva.estado)) {
        throw new HttpError(400, 'Solo se pueden cancelar reservas pendientes o aprobadas');
    }
    const hora = String(reserva.horaInicio).padStart(2, '0');
    const inicio = new Date(`${reserva.dia}T${hora}:00:00`);
    if (inicio <= new Date()) {
        throw new HttpError(400, 'Solo se pueden cancelar reservas que aún no inician');
    }
}

function validarEquipoOperativo({ equipoCodigo }) {
    if (!equipoCodigo) return;

    const equipo = equiposService.obtenerPorId(equipoCodigo);
    if (equipo.estado !== 'O') {
        const estado = equipo.estado === 'D' ? 'dañado' : 'en reparación';
        throw new HttpError(409, `El equipo está ${estado} y no se puede reservar`);
    }
}

const reglas = [
    validarNoPasada,
    validarLaboratorioDisponible,
    validarSinBloqueo,
    validarEquipoDelLaboratorio,
    validarSinLaboratorioCompletoAprobado,
    validarSinCruces,
    validarCapacidad,
    validarEquipoOperativo,
];

function validarReserva(datos) {
    const contexto = obtenerContexto(datos);
    for (const regla of reglas) {
        regla(contexto);
    }
}

export { validarReserva, validarCancelable };