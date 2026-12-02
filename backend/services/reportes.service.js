import db from '../../database/connection.js';
import { esFinDeSemana } from '../utils/formato.js';

function diasHabiles(desde, hasta) {
    const dias = [];
    const fin = new Date(`${hasta}T00:00:00`);
    for (let fecha = new Date(`${desde}T00:00:00`); fecha <= fin; fecha.setDate(fecha.getDate() + 1)) {
        const dia = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
        if (!esFinDeSemana(dia)) dias.push(dia);
    }
    return dias;
}

function redondear(valor) {
    return Math.round(valor * 10) / 10;
}

function ocupacionPorLaboratorio(desde, hasta) {
    const dias = diasHabiles(desde, hasta);

    const laboratorios = db
        .prepare('SELECT lab_codigo AS codigo, lab_nombre AS nombre, lab_capacidad AS capacidad FROM LAB_LABORATORIOS ORDER BY lab_codigo')
        .all();

    const atencion = db
        .prepare(`
            SELECT a.lab_codigo AS laboratorioCodigo, h.hor_codigo AS horarioCodigo, h.hor_hora_final - h.hor_hora_inicio AS horas
            FROM LAB_ATENCION a
            JOIN LAB_HORARIOS h ON h.hor_codigo = a.hor_codigo
        `)
        .all();

    const bloqueos = db
        .prepare(`
            SELECT blo_fecha AS dia, lab_codigo AS laboratorioCodigo, hor_codigo AS horarioCodigo
            FROM LAB_BLOQUEOS
            WHERE blo_fecha BETWEEN ? AND ?
        `)
        .all(desde, hasta);

    const reservas = db
        .prepare(`
            SELECT lab_codigo AS laboratorioCodigo, res_dia AS dia, hor_codigo AS horarioCodigo,
                   SUM(equ_codigo IS NULL) AS completas, SUM(equ_codigo IS NOT NULL) AS puestos
            FROM LAB_RESERVAS
            WHERE res_estado IN ('A', 'F') AND res_dia BETWEEN ? AND ?
            GROUP BY lab_codigo, res_dia, hor_codigo
        `)
        .all(desde, hasta);

    const estaBloqueada = (laboratorioCodigo, dia, horarioCodigo) =>
        bloqueos.some(
            (b) =>
                b.dia === dia &&
                (b.laboratorioCodigo === null || b.laboratorioCodigo === laboratorioCodigo) &&
                (b.horarioCodigo === null || b.horarioCodigo === horarioCodigo)
        );

    return laboratorios.map((laboratorio) => {
        let horasAtencion = 0;
        let horasReservadas = 0;

        for (const dia of dias) {
            for (const franja of atencion.filter((a) => a.laboratorioCodigo === laboratorio.codigo)) {
                if (estaBloqueada(laboratorio.codigo, dia, franja.horarioCodigo)) continue;

                horasAtencion += franja.horas;
                const reserva = reservas.find(
                    (r) => r.laboratorioCodigo === laboratorio.codigo && r.dia === dia && r.horarioCodigo === franja.horarioCodigo
                );
                if (!reserva) continue;

                const proporcion = reserva.completas ? 1 : Math.min(reserva.puestos / laboratorio.capacidad, 1);
                horasReservadas += franja.horas * proporcion;
            }
        }

        return {
            codigo: laboratorio.codigo,
            nombre: laboratorio.nombre,
            horasAtencion,
            horasReservadas: redondear(horasReservadas),
            horasLibres: redondear(horasAtencion - horasReservadas),
            porcentaje: horasAtencion ? redondear((horasReservadas / horasAtencion) * 100) : 0,
        };
    });
}

function equiposConMasIncidencias(limite = 5) {
    return db
        .prepare(`
            SELECT
                e.equ_codigo AS codigo,
                e.equ_inventario AS inventario,
                e.equ_tipo AS tipo,
                e.equ_estado AS estado,
                l.lab_nombre AS laboratorio,
                COUNT(i.inc_codigo) AS incidencias
            FROM LAB_INCIDENCIAS i
            JOIN LAB_EQUIPOS e ON e.equ_codigo = i.equ_codigo
            JOIN LAB_LABORATORIOS l ON l.lab_codigo = e.lab_codigo
            GROUP BY e.equ_codigo
            ORDER BY incidencias DESC, e.equ_codigo
            LIMIT ?
        `)
        .all(Number(limite));
}

export { ocupacionPorLaboratorio, equiposConMasIncidencias };
