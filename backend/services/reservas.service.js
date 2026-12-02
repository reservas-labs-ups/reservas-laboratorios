import db, { transaccion } from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import { textoFranja } from '../utils/formato.js';
import { validarReserva, validarCancelable } from './reglasReservas.service.js';
import * as notificacionesService from './notificaciones.service.js';

const SELECT_RESERVA = `
    SELECT
        r.res_codigo AS codigo,
        r.res_estado AS estado,
        r.res_cantidad_equipos AS cantidadEquipos,
        r.res_dia AS dia,
        r.res_motivo AS motivo,
        r.res_mensaje AS mensaje,
        r.equ_codigo AS equipoCodigo,
        e.equ_inventario AS equipoInventario,
        r.hor_codigo AS horarioCodigo,
        h.hor_hora_inicio AS horaInicio,
        h.hor_hora_final AS horaFinal,
        r.usu_codigo AS usuarioCodigo,
        u.usu_nombre AS usuario,
        u.usu_rol AS rolUsuario,
        r.mat_codigo AS materiaCodigo,
        m.mat_nombre AS materia,
        r.lab_codigo AS laboratorioCodigo,
        l.lab_nombre AS labNombre
    FROM LAB_RESERVAS r
    JOIN LAB_HORARIOS h ON h.hor_codigo = r.hor_codigo
    JOIN LAB_USUARIOS u ON u.usu_codigo = r.usu_codigo
    JOIN LAB_MATERIAS m ON m.mat_codigo = r.mat_codigo
    JOIN LAB_LABORATORIOS l ON l.lab_codigo = r.lab_codigo
    LEFT JOIN LAB_EQUIPOS e ON e.equ_codigo = r.equ_codigo
`;

const ESTADOS_VENCIDOS = [
    {
        estado: 'A',
        nuevoEstado: 'F',
        hora: 'h.hor_hora_final',
        mensaje: null,
        aviso: 'finalizó automáticamente',
    },
    {
        estado: 'P',
        nuevoEstado: 'R',
        hora: 'h.hor_hora_inicio',
        mensaje: 'La solicitud venció sin respuesta del administrador',
        aviso: 'venció sin respuesta del administrador',
    },
];

function franjaDe(reserva) {
    return textoFranja({ ...reserva, laboratorio: reserva.labNombre });
}

function finalizarVencidas() {
    return transaccion(() => {
        let cantidad = 0;
        for (const { estado, nuevoEstado, hora, mensaje, aviso } of ESTADOS_VENCIDOS) {
            const vencidas = db
                .prepare(`
                    ${SELECT_RESERVA}
                    WHERE r.res_estado = ?
                      AND r.res_dia || ' ' || printf('%02d:00:00', ${hora}) <= datetime('now', 'localtime')
                `)
                .all(estado);

            const actualizar = db.prepare('UPDATE LAB_RESERVAS SET res_estado = ?, res_mensaje = COALESCE(?, res_mensaje) WHERE res_codigo = ?');
            for (const reserva of vencidas) {
                actualizar.run(nuevoEstado, mensaje, reserva.codigo);
                notificacionesService.crear({
                    usuarioCodigo: reserva.usuarioCodigo,
                    mensaje: `Tu reserva de ${franjaDe(reserva)} ${aviso}.`,
                });
            }
            cantidad += vencidas.length;
        }
        return cantidad;
    });
}

function obtenerTodas({ usuario, laboratorio, estado, dia } = {}) {
    finalizarVencidas();

    const filtros = [
        ['r.usu_codigo = ?', usuario && Number(usuario)],
        ['r.lab_codigo = ?', laboratorio && Number(laboratorio)],
        ['r.res_estado = ?', estado],
        ['r.res_dia = ?', dia],
    ].filter(([, valor]) => valor);

    const where = filtros.length ? `WHERE ${filtros.map(([condicion]) => condicion).join(' AND ')}` : '';

    return db
        .prepare(`${SELECT_RESERVA} ${where} ORDER BY r.res_dia DESC, h.hor_hora_inicio`)
        .all(...filtros.map(([, valor]) => valor));
}

function obtenerPorId(id) {
    finalizarVencidas();

    const reserva = db.prepare(`${SELECT_RESERVA} WHERE r.res_codigo = ?`).get(id);
    if (!reserva) {
        throw new HttpError(404, 'Reserva no encontrada');
    }
    return reserva;
}

function crear(datos) {
    validarReserva(datos);

    const esPuesto = Boolean(datos.equipoCodigo);

    const { lastInsertRowid } = db
        .prepare(`
            INSERT INTO LAB_RESERVAS
                (res_estado, res_cantidad_equipos, res_dia, res_motivo, hor_codigo, usu_codigo, mat_codigo, lab_codigo, equ_codigo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
            esPuesto ? 'A' : 'P',
            Number(datos.cantidadEquipos),
            datos.dia,
            datos.motivo.trim(),
            Number(datos.horarioCodigo),
            Number(datos.usuarioCodigo),
            Number(datos.materiaCodigo),
            Number(datos.laboratorioCodigo),
            esPuesto ? Number(datos.equipoCodigo) : null
        );

    const reserva = obtenerPorId(lastInsertRowid);

    if (esPuesto) {
        notificacionesService.crear({
            usuarioCodigo: reserva.usuarioCodigo,
            mensaje: `Tu reserva del equipo ${reserva.equipoInventario} fue aprobada automáticamente: ${franjaDe(reserva)}.`,
        });
    } else {
        notificacionesService.notificarAdministradores(
            `Nueva solicitud de laboratorio de ${reserva.usuario}: ${franjaDe(reserva)} (${reserva.materia}).`
        );
    }

    return reserva;
}

function responderSolicitud(id, estado, mensaje) {
    const reserva = obtenerPorId(id);

    if (reserva.estado !== 'P') {
        throw new HttpError(400, 'Solo se pueden aprobar o rechazar reservas pendientes');
    }

    if (estado === 'A') {
        validarReserva({ ...reserva, excluirId: id });
    }

    db.prepare('UPDATE LAB_RESERVAS SET res_estado = ?, res_mensaje = ? WHERE res_codigo = ?').run(estado, mensaje?.trim() || null, id);

    const resultado = estado === 'A' ? 'aprobada' : 'rechazada';
    notificacionesService.crear({
        usuarioCodigo: reserva.usuarioCodigo,
        mensaje: `Tu solicitud de ${franjaDe(reserva)} fue ${resultado}${mensaje ? `: ${mensaje.trim()}` : ''}.`,
    });

    return obtenerPorId(id);
}

function cancelar(id, usuario) {
    const reserva = obtenerPorId(id);
    validarCancelable(reserva);

    db.prepare("UPDATE LAB_RESERVAS SET res_estado = 'C' WHERE res_codigo = ?").run(id);

    if (usuario.codigo === reserva.usuarioCodigo) {
        notificacionesService.notificarAdministradores(`${reserva.usuario} canceló su reserva: ${franjaDe(reserva)}.`);
    } else {
        notificacionesService.crear({
            usuarioCodigo: reserva.usuarioCodigo,
            mensaje: `El administrador canceló tu reserva: ${franjaDe(reserva)}.`,
        });
    }

    return obtenerPorId(id);
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_RESERVAS WHERE res_codigo = ?').run(id);
}

function obtenerResumen() {
    finalizarVencidas();

    const filas = db.prepare('SELECT res_estado AS estado, COUNT(*) AS cantidad FROM LAB_RESERVAS GROUP BY res_estado').all();
    const cantidad = (estado) => filas.find((fila) => fila.estado === estado)?.cantidad ?? 0;

    return {
        pendientes: cantidad('P'),
        aprobadas: cantidad('A'),
        rechazadas: cantidad('R'),
        canceladas: cantidad('C'),
        finalizadas: cantidad('F'),
    };
}

export { obtenerTodas, obtenerPorId, crear, responderSolicitud, cancelar, eliminar, obtenerResumen, finalizarVencidas };
