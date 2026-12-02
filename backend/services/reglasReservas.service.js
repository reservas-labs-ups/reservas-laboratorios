import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import { esFinDeSemana, inicioDeFranja } from '../utils/formato.js';
import * as laboratoriosService from './laboratorios.service.js';
import * as horariosService from './horarios.service.js';
import * as equiposService from './equipos.service.js';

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

function existeReservaActiva({ dia, horarioCodigo, excluirId }, condicion, ...valores) {
    return db
        .prepare(`
            SELECT 1 FROM LAB_RESERVAS
            WHERE res_dia = ? AND hor_codigo = ?
              AND res_estado IN ('P', 'A')
              AND res_codigo <> ?
              AND ${condicion}
        `)
        .get(dia, horarioCodigo, excluirId, ...valores);
}

function validarNoPasada({ dia, horario }) {
    if (inicioDeFranja(dia, horario.horaInicio) <= new Date()) {
        throw new HttpError(400, 'No se puede reservar en una fecha u hora que ya pasó');
    }
}

function validarDiaHabil({ dia }) {
    if (esFinDeSemana(dia)) {
        throw new HttpError(400, 'Solo se puede reservar de lunes a viernes');
    }
}

function validarFranjaDelLaboratorio({ laboratorioCodigo, horarioCodigo }) {
    if (!horariosService.atiendeLaboratorio(laboratorioCodigo, horarioCodigo)) {
        throw new HttpError(400, 'El laboratorio no atiende en esa franja horaria');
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

function validarEquipo({ equipoCodigo, laboratorioCodigo }) {
    if (!equipoCodigo) return;

    const equipo = equiposService.obtenerPorId(equipoCodigo);
    if (equipo.laboratorioCodigo !== laboratorioCodigo) {
        throw new HttpError(400, 'El equipo no pertenece a ese laboratorio');
    }
    if (equipo.estado !== 'O') {
        const estado = equipo.estado === 'D' ? 'dañado' : 'en reparación';
        throw new HttpError(409, `El equipo está ${estado} y no se puede reservar`);
    }
}

function validarLaboratorioCompleto(contexto) {
    if (contexto.equipoCodigo) return;

    if (existeReservaActiva(contexto, 'equ_codigo IS NULL AND lab_codigo = ?', contexto.laboratorioCodigo)) {
        throw new HttpError(409, 'El laboratorio ya tiene una reserva de laboratorio completo en esa franja');
    }
    if (existeReservaActiva(contexto, 'equ_codigo IS NOT NULL AND lab_codigo = ?', contexto.laboratorioCodigo)) {
        throw new HttpError(409, 'El laboratorio ya tiene puestos reservados por estudiantes en esa franja');
    }
}

function validarPuesto(contexto) {
    if (!contexto.equipoCodigo) return;

    if (existeReservaActiva(contexto, "equ_codigo IS NULL AND res_estado = 'A' AND lab_codigo = ?", contexto.laboratorioCodigo)) {
        throw new HttpError(409, 'El laboratorio está reservado completo por un docente en esa franja');
    }
    if (existeReservaActiva(contexto, 'equ_codigo = ?', contexto.equipoCodigo)) {
        throw new HttpError(409, 'El equipo ya está reservado en esa franja');
    }

    const { ocupados } = db
        .prepare(`
            SELECT COUNT(*) AS ocupados FROM LAB_RESERVAS
            WHERE res_dia = ? AND hor_codigo = ? AND lab_codigo = ?
              AND equ_codigo IS NOT NULL AND res_estado IN ('P', 'A') AND res_codigo <> ?
        `)
        .get(contexto.dia, contexto.horarioCodigo, contexto.laboratorioCodigo, contexto.excluirId);

    if (ocupados >= contexto.laboratorio.capacidad) {
        throw new HttpError(409, 'Sin cupo: el laboratorio ya está lleno en esa franja');
    }
}

function validarUsuarioLibre(contexto) {
    if (existeReservaActiva(contexto, 'usu_codigo = ?', contexto.usuarioCodigo)) {
        throw new HttpError(409, 'Ya tiene otra reserva en esa misma franja');
    }
}

const reglas = [
    validarNoPasada,
    validarDiaHabil,
    validarFranjaDelLaboratorio,
    validarLaboratorioDisponible,
    validarSinBloqueo,
    validarEquipo,
    validarLaboratorioCompleto,
    validarPuesto,
    validarUsuarioLibre,
];

function validarReserva(datos) {
    const contexto = obtenerContexto(datos);
    for (const regla of reglas) {
        regla(contexto);
    }
}

function validarCancelable(reserva) {
    if (!['P', 'A'].includes(reserva.estado)) {
        throw new HttpError(400, 'Solo se pueden cancelar reservas pendientes o aprobadas');
    }
    if (inicioDeFranja(reserva.dia, reserva.horaInicio) <= new Date()) {
        throw new HttpError(400, 'Solo se pueden cancelar reservas que aún no inician');
    }
}

export { validarReserva, validarCancelable };
