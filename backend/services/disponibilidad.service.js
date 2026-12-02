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

function estadoDeFranja({ laboratorio, bloqueo, completa, puestosOcupados, rol }) {
    if (laboratorio.estado === 'M') {
        return { estado: 'bloqueada', cuposLibres: 0, motivo: 'Laboratorio en mantenimiento' };
    }
    if (bloqueo) {
        return { estado: 'bloqueada', cuposLibres: 0, motivo: bloqueo.motivo };
    }
    if (completa?.estado === 'A') {
        return { estado: 'reservada', cuposLibres: 0, motivo: 'Reservado completo por un docente' };
    }
    if (completa && rol !== 'E') {
        return { estado: 'reservada', cuposLibres: 0, motivo: 'Solicitud de laboratorio pendiente' };
    }

    const cuposLibres = Math.max(laboratorio.capacidad - puestosOcupados, 0);
    if (cuposLibres === 0) {
        return { estado: 'reservada', cuposLibres, motivo: 'Sin cupos' };
    }
    return { estado: 'libre', cuposLibres, motivo: null };
}

function disponibilidadSemanal(laboratorioCodigo, semana, usuario) {
    const laboratorio = laboratoriosService.obtenerPorId(laboratorioCodigo);
    const horarios = horariosService.obtenerTodos({ laboratorio: laboratorioCodigo });
    const dias = diasDeLaSemana(semana);
    const desde = dias[0];
    const hasta = dias[dias.length - 1];

    const bloqueos = db
        .prepare(`
            SELECT blo_fecha AS fecha, hor_codigo AS horarioCodigo, blo_tipo AS tipo, blo_motivo AS motivo
            FROM LAB_BLOQUEOS
            WHERE blo_fecha BETWEEN ? AND ? AND (lab_codigo = ? OR lab_codigo IS NULL)
        `)
        .all(desde, hasta, laboratorioCodigo);

    const reservas = db
        .prepare(`
            SELECT r.res_codigo AS codigo, r.res_dia AS dia, r.hor_codigo AS horarioCodigo,
                   r.equ_codigo AS equipoCodigo, r.res_estado AS estado, r.res_motivo AS motivo,
                   r.res_cantidad_equipos AS cantidadEquipos, r.usu_codigo AS usuarioCodigo,
                   u.usu_nombre AS usuario, m.mat_nombre AS materia, e.equ_inventario AS equipo
            FROM LAB_RESERVAS r
            JOIN LAB_USUARIOS u ON u.usu_codigo = r.usu_codigo
            LEFT JOIN LAB_MATERIAS m ON m.mat_codigo = r.mat_codigo
            LEFT JOIN LAB_EQUIPOS e ON e.equ_codigo = r.equ_codigo
            WHERE r.lab_codigo = ? AND r.res_dia BETWEEN ? AND ? AND r.res_estado IN ('P', 'A')
        `)
        .all(laboratorioCodigo, desde, hasta);

    const franjas = dias.flatMap((dia) =>
        horarios.map((horario) => {
            const enFranja = reservas.filter((r) => r.dia === dia && r.horarioCodigo === horario.codigo);
            const bloqueo = bloqueos.find(
                (b) => b.fecha === dia && (b.horarioCodigo === null || b.horarioCodigo === horario.codigo)
            );
            const visibles = usuario.rol === 'A' ? enFranja : enFranja.filter((r) => r.usuarioCodigo === usuario.codigo);

            return {
                dia,
                horarioCodigo: horario.codigo,
                horaInicio: horario.horaInicio,
                horaFinal: horario.horaFinal,
                bloqueoTipo: bloqueo?.tipo ?? null,
                reservas: visibles.map(({ usuarioCodigo, ...reserva }) => reserva),
                ...estadoDeFranja({
                    laboratorio,
                    bloqueo,
                    completa: enFranja.find((r) => r.equipoCodigo === null),
                    puestosOcupados: enFranja.filter((r) => r.equipoCodigo !== null).length,
                    rol: usuario.rol,
                }),
            };
        })
    );

    return {
        laboratorio: { codigo: laboratorio.codigo, nombre: laboratorio.nombre, capacidad: laboratorio.capacidad },
        dias,
        horarios,
        franjas,
    };
}

export { disponibilidadSemanal };
