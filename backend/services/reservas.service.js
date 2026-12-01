
import db from "../../database/connection.js";
import { HttpError } from "../utils/errores.js";
import { validarReserva } from "./reglasReservas.service.js";
import * as notificacionesService from "./notificaciones.service.js";

const SELECT_RESERVA = `
    SELECT
        r.res_codigo AS codigo,
        r.res_estado AS estado,
        r.res_cantidad_equipos AS cantidadEquipos,
        r.res_dia AS dia,
        r.res_motivo AS motivo,
        r.res_mensaje AS mensaje,
        r.equ_codigo AS equipoCodigo,
        r.hor_codigo AS horarioCodigo,
        h.hor_hora_inicio AS horaInicio,
        h.hor_hora_final AS horaFinal,
        r.usu_codigo AS usuarioCodigo,
        u.usu_nombre AS usuario,
        u.usu_rol AS rolUsuario,
        r.mat_codigo AS materiaCodigo,
        m.mat_nombre AS materia,
        r.lab_codigo AS laboratorioCodigo,
        l.lab_ubicacion AS laboratorio,
        l.lab_nombre AS labNombre
    FROM LAB_RESERVAS r
    JOIN LAB_HORARIOS h ON h.hor_codigo = r.hor_codigo
    JOIN LAB_USUARIOS u ON u.usu_codigo = r.usu_codigo
    JOIN LAB_MATERIAS m ON m.mat_codigo = r.mat_codigo
    JOIN LAB_LABORATORIOS l ON l.lab_codigo = r.lab_codigo
`;

function textoFranja(reserva) {
    return `${reserva.labNombre}, ${reserva.dia} de ${String(reserva.horaInicio).padStart(2, '0')}:00 a ${String(reserva.horaFinal).padStart(2, '0')}:00`;
}

function finalizarVencidas() {
    const vencidas = db.prepare(`
        ${SELECT_RESERVA}
        WHERE r.res_estado = 'A'
          AND r.res_dia || ' ' || printf('%02d:00:00', h.hor_hora_final) <= datetime('now', 'localtime')
    `).all();
    if (!vencidas.length) return 0;

    const finalizar = db.transaction(() => {
        let cantidad = 0;
        const actualizar = db.prepare("UPDATE LAB_RESERVAS SET res_estado = 'F' WHERE res_codigo = ? AND res_estado = 'A'");
        for (const reserva of vencidas) {
            const resultado = actualizar.run(reserva.codigo);
            if (!resultado.changes) continue;
            cantidad += 1;
            notificacionesService.crear({
                usuarioCodigo: reserva.usuarioCodigo,
                mensaje: `Tu reserva de ${textoFranja(reserva)} finalizó automáticamente.`,
            });
        }
        return cantidad;
    });
    return finalizar();
}

function obtenerTodas({ usuario, laboratorio, estado, dia } = {}) {
    finalizarVencidas();

    const condiciones = [];
    const valores = [];

    if (usuario) {
        condiciones.push("r.usu_codigo = ?");
        valores.push(Number(usuario));
    }
    if (laboratorio) {
        condiciones.push("r.lab_codigo = ?");
        valores.push(Number(laboratorio));
    }
    if (estado) {
        condiciones.push("r.res_estado = ?");
        valores.push(estado);
    }
    if (dia) {
        condiciones.push("r.res_dia = ?");
        valores.push(dia);
    }

    const where = condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : "";

    return db
        .prepare(
            `${SELECT_RESERVA} ${where} ORDER BY r.res_dia DESC, h.hor_hora_inicio`,
        )
        .all(...valores);
}

function obtenerPorId(id) {
    finalizarVencidas();

    const reserva = db
        .prepare(`${SELECT_RESERVA} WHERE r.res_codigo = ?`)
        .get(id);

    if (!reserva) {
        throw new HttpError(404, "Reserva no encontrada");
    }

    return reserva;
}

function notificarAdministradores(mensaje) {
    const administradores = db
        .prepare("SELECT usu_codigo AS codigo FROM LAB_USUARIOS WHERE usu_rol = 'A'")
        .all();

    for (const admin of administradores) {
        notificacionesService.crear({
            mensaje,
            usuarioCodigo: admin.codigo,
        });
    }
}

function notificarUsuarioReserva(reserva, mensaje) {
    notificacionesService.crear({
        usuarioCodigo: reserva.usuarioCodigo,
        mensaje: `${mensaje}: ${textoFranja(reserva)}.`,
    });
}

function crear({
    cantidadEquipos,
    dia,
    motivo,
    horarioCodigo,
    usuarioCodigo,
    materiaCodigo,
    laboratorioCodigo,
    equipoCodigo,
}) {
    validarReserva({
        dia,
        horarioCodigo,
        usuarioCodigo,
        laboratorioCodigo,
        equipoCodigo,
    });

    const estado = equipoCodigo ? "A" : "P";

    const resultado = db
        .prepare(`
            INSERT INTO LAB_RESERVAS
                (res_estado, res_cantidad_equipos, res_dia, res_motivo, hor_codigo, usu_codigo, mat_codigo, lab_codigo, equ_codigo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
            estado,
            Number(cantidadEquipos),
            dia,
            motivo,
            Number(horarioCodigo),
            Number(usuarioCodigo),
            Number(materiaCodigo),
            Number(laboratorioCodigo),
            equipoCodigo ? Number(equipoCodigo) : null,
        );

    const reserva = obtenerPorId(resultado.lastInsertRowid);

    notificarAdministradores(
        `${reserva.equipoCodigo ? 'Nueva reserva' : 'Nueva solicitud de laboratorio'} de ${reserva.usuario}: ${textoFranja(reserva)} (${reserva.materia})`,
    );
    if (reserva.equipoCodigo) {
        notificarUsuarioReserva(reserva, 'Tu reserva fue aprobada automáticamente');
    }

    return reserva;
}

function actualizar(
    id,
    {
        cantidadEquipos,
        dia,
        motivo,
        horarioCodigo,
        materiaCodigo,
        laboratorioCodigo,
    },
) {
    const actual = obtenerPorId(id);

    validarReserva({
        dia: dia ?? actual.dia,
        usuarioCodigo: actual.usuarioCodigo,
        laboratorioCodigo: laboratorioCodigo ?? actual.laboratorioCodigo,
        horarioCodigo: horarioCodigo ?? actual.horarioCodigo,
        equipoCodigo: actual.equipoCodigo,
        excluirId: id,
    });

    const aNumero = (valor) => (valor !== undefined ? Number(valor) : null);

    db.prepare(`
        UPDATE LAB_RESERVAS SET
            res_cantidad_equipos = COALESCE(?, res_cantidad_equipos),
            res_dia = COALESCE(?, res_dia),
            res_motivo = COALESCE(?, res_motivo),
            hor_codigo = COALESCE(?, hor_codigo),
            mat_codigo = COALESCE(?, mat_codigo),
            lab_codigo = COALESCE(?, lab_codigo)
        WHERE res_codigo = ?
    `).run(
        aNumero(cantidadEquipos),
        dia ?? null,
        motivo ?? null,
        aNumero(horarioCodigo),
        aNumero(materiaCodigo),
        aNumero(laboratorioCodigo),
        id,
    );

    return obtenerPorId(id);
}

function responderSolicitud(id, estado, mensaje) {
    const reserva = obtenerPorId(id);

    if (reserva.estado !== "P") {
        throw new HttpError(
            400,
            "Solo se pueden aprobar o rechazar reservas pendientes",
        );
    }

    if (estado === "A") {
        validarReserva({
            dia: reserva.dia,
            horarioCodigo: reserva.horarioCodigo,
            usuarioCodigo: reserva.usuarioCodigo,
            laboratorioCodigo: reserva.laboratorioCodigo,
            equipoCodigo: reserva.equipoCodigo,
            excluirId: id,
        });
    }

    db.prepare(
        "UPDATE LAB_RESERVAS SET res_estado = ?, res_mensaje = ? WHERE res_codigo = ?",
    ).run(estado, mensaje ?? null, id);

    const resultado = estado === "A" ? "aprobada" : "rechazada";
    notificarUsuarioReserva(reserva, `Tu solicitud fue ${resultado}${mensaje ? `: ${mensaje}` : ""}`);

    return obtenerPorId(id);
}

function cambiarEstado(id, estado) {
    const reserva = obtenerPorId(id);
    if (reserva.estado === estado) return reserva;

    db.prepare("UPDATE LAB_RESERVAS SET res_estado = ? WHERE res_codigo = ?").run(
        estado,
        id,
    );

    if (estado === 'C') notificarUsuarioReserva(reserva, 'Tu reserva fue cancelada');
    else if (estado === 'A') notificarUsuarioReserva(reserva, 'Tu solicitud fue aprobada');
    else if (estado === 'R') notificarUsuarioReserva(reserva, 'Tu solicitud fue rechazada');
    else if (estado === 'F') notificarUsuarioReserva(reserva, 'Tu reserva finalizó');

    return obtenerPorId(id);
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare("DELETE FROM LAB_RESERVAS WHERE res_codigo = ?").run(id);
}

function obtenerResumen() {
    finalizarVencidas();

    const resultados = db
        .prepare(`
            SELECT res_estado AS estado, COUNT(*) AS cantidad
            FROM LAB_RESERVAS
            GROUP BY res_estado
        `)
        .all();

    const resumen = {
        pendientes: 0,
        aprobadas: 0,
        rechazadas: 0,
    };

    for (const reserva of resultados) {
        if (reserva.estado === "P") {
            resumen.pendientes = reserva.cantidad;
        }

        if (reserva.estado === "A") {
            resumen.aprobadas = reserva.cantidad;
        }

        if (reserva.estado === "R") {
            resumen.rechazadas = reserva.cantidad;
        }
    }

    return resumen;
}

export {
    obtenerTodas,
    obtenerPorId,
    crear,
    actualizar,
    responderSolicitud,
    cambiarEstado,
    eliminar,
    obtenerResumen,
    finalizarVencidas,
};
