import db from '../../database/connection.js';
import * as laboratoriosService from './laboratorios.service.js';
import * as horariosService from './horarios.service.js';

function formatear(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

function diasDeLaSemana(fecha) {
    const lunes = new Date(`${fecha}T00:00:00`);
    lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7));

    return Array.from({ length: 5 }, (_, i) => {
        const dia = new Date(lunes);
        dia.setDate(lunes.getDate() + i);
        return formatear(dia);
    });
}

function disponibilidadSemanal(laboratorioCodigo, semana) {
    const laboratorio = laboratoriosService.obtenerPorId(laboratorioCodigo);
    const horarios = horariosService.obtenerTodos();
    const dias = diasDeLaSemana(semana);
    const desde = dias[0];
    const hasta = dias[dias.length - 1];

    const bloqueos = db
        .prepare(`
            SELECT blo_fecha AS fecha, hor_codigo AS horarioCodigo, blo_motivo AS motivo
            FROM LAB_BLOQUEOS
            WHERE blo_fecha BETWEEN ? AND ? AND (lab_codigo = ? OR lab_codigo IS NULL)
        `)
        .all(desde, hasta, laboratorioCodigo);

    const reservas = db
        .prepare(`
            SELECT res_dia AS dia, hor_codigo AS horarioCodigo, equ_codigo AS equipoCodigo, res_estado AS estado
            FROM LAB_RESERVAS
            WHERE lab_codigo = ? AND res_dia BETWEEN ? AND ? AND res_estado IN ('P', 'A')
        `)
        .all(laboratorioCodigo, desde, hasta);

    const franjas = [];
    for (const dia of dias) {
        for (const horario of horarios) {
            const franja = {
                dia,
                horarioCodigo: horario.codigo,
                horaInicio: horario.horaInicio,
                horaFinal: horario.horaFinal,
                estado: 'libre',
                cuposLibres: laboratorio.capacidad,
                motivo: null,
            };

            const bloqueo = bloqueos.find(
                (b) => b.fecha === dia && (b.horarioCodigo === null || b.horarioCodigo === horario.codigo)
            );
            const enFranja = reservas.filter((r) => r.dia === dia && r.horarioCodigo === horario.codigo);
            const completaAprobada = enFranja.some((r) => r.equipoCodigo === null && r.estado === 'A');
            const puestosOcupados = enFranja.filter((r) => r.equipoCodigo !== null).length;

            if (laboratorio.estado === 'M') {
                Object.assign(franja, { estado: 'bloqueada', cuposLibres: 0, motivo: 'Laboratorio en mantenimiento' });
            } else if (bloqueo) {
                Object.assign(franja, { estado: 'bloqueada', cuposLibres: 0, motivo: bloqueo.motivo });
            } else if (completaAprobada) {
                Object.assign(franja, { estado: 'reservada', cuposLibres: 0, motivo: 'Reservado completo por un docente' });
            } else {
                franja.cuposLibres = Math.max(laboratorio.capacidad - puestosOcupados, 0);
                if (franja.cuposLibres === 0) {
                    Object.assign(franja, { estado: 'reservada', motivo: 'Sin cupos' });
                }
            }

            franjas.push(franja);
        }
    }

    return {
        laboratorio: { codigo: laboratorio.codigo, nombre: laboratorio.nombre, capacidad: laboratorio.capacidad },
        dias,
        horarios,
        franjas,
    };
}

export { disponibilidadSemanal };