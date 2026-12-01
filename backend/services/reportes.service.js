import db from '../../database/connection.js';

function contarDiasHabiles(desde, hasta) {
    let dias = 0;
    const fin = new Date(`${hasta}T00:00:00`);
    for (let d = new Date(`${desde}T00:00:00`); d <= fin; d.setDate(d.getDate() + 1)) {
        const diaSemana = d.getDay();
        if (diaSemana !== 0 && diaSemana !== 6) dias++;
    }
    return dias;
}

function ocupacionPorLaboratorio(desde, hasta) {
    const { horasPorDia } = db
        .prepare('SELECT COALESCE(SUM(hor_hora_final - hor_hora_inicio), 0) AS horasPorDia FROM LAB_HORARIOS')
        .get();
    const horasAtencion = contarDiasHabiles(desde, hasta) * horasPorDia;

    const filas = db
        .prepare(`
            SELECT
                l.lab_codigo AS codigo,
                l.lab_nombre AS nombre,
                COALESCE(SUM(h.hor_hora_final - h.hor_hora_inicio), 0) AS horasReservadas
            FROM LAB_LABORATORIOS l
            LEFT JOIN (
                SELECT DISTINCT lab_codigo, res_dia, hor_codigo
                FROM LAB_RESERVAS
                WHERE res_estado IN ('A', 'F') AND res_dia BETWEEN ? AND ?
            ) r ON r.lab_codigo = l.lab_codigo
            LEFT JOIN LAB_HORARIOS h ON h.hor_codigo = r.hor_codigo
            GROUP BY l.lab_codigo
            ORDER BY l.lab_codigo
        `)
        .all(desde, hasta);

    return filas.map((fila) => ({
        ...fila,
        horasAtencion,
        horasLibres: Math.max(0, horasAtencion - fila.horasReservadas),
        porcentaje: horasAtencion ? Math.round((fila.horasReservadas / horasAtencion) * 1000) / 10 : 0,
    }));
}

function equiposConMasIncidencias(limite = 5) {
    return db
        .prepare(`
            SELECT
                e.equ_codigo AS codigo,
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
